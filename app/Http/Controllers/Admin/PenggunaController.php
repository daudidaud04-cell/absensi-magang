<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class PenggunaController extends Controller
{
    private const ROLES = ['admin', 'superadmin'];

    public function index()
    {
        $users = User::query()
            ->whereIn('role', self::ROLES)
            ->orderByRaw("role = 'superadmin' desc")
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'aktif' => (bool) $u->is_active,
                'dibuat' => $u->created_at?->format('Y-m-d'),
            ]);

        return Inertia::render('admin/pengguna', ['users' => $users]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
            'role' => ['required', Rule::in(self::ROLES)],
        ]);

        $user = new User(Arr::only($data, ['name', 'email', 'password']));
        $user->role = $data['role'];
        $user->is_active = true;
        $user->email_verified_at = now();
        $user->save();

        ActivityLogger::log(
            'pengguna.dibuat',
            "Membuat akun {$user->role} {$user->name}",
            $user,
            ['email' => $user->email, 'role' => $user->role],
        );

        return back()->with('success', 'Akun berhasil dibuat.');
    }

    public function update(Request $request, User $user)
    {
        abort_unless(in_array($user->role, self::ROLES, true), 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', Password::defaults(), 'confirmed'],
            'role' => ['required', Rule::in(self::ROLES)],
        ]);

        $turunRole = $user->role === 'superadmin' && $data['role'] !== 'superadmin';

        if ($user->id === $request->user()->id && $data['role'] !== $user->role) {
            return back()->withErrors(['role' => 'Anda tidak dapat mengubah role akun sendiri.']);
        }

        if ($turunRole && $this->sisaSuperAdminAktif($user) === 0) {
            return back()->withErrors(['role' => 'Tidak dapat menurunkan Super Admin aktif terakhir.']);
        }

        $user->fill(Arr::only($data, ['name', 'email']));
        $user->role = $data['role'];

        if (! empty($data['password'])) {
            $user->password = $data['password'];
        }

        $perubahan = ActivityLogger::perubahan($user);

        if (! $perubahan) {
            return back()->with('success', 'Tidak ada perubahan.');
        }

        $user->save();

        ActivityLogger::log(
            'pengguna.diubah',
            "Mengubah akun {$user->name} (".implode(', ', array_keys($perubahan)).')',
            $user,
            $perubahan,
        );

        return back()->with('success', 'Akun berhasil diperbarui.');
    }

    public function status(Request $request, User $user)
    {
        abort_unless(in_array($user->role, self::ROLES, true), 404);

        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Anda tidak dapat menonaktifkan akun sendiri.');
        }

        if ($user->is_active && $user->role === 'superadmin' && $this->sisaSuperAdminAktif($user) === 0) {
            return back()->with('error', 'Tidak dapat menonaktifkan Super Admin aktif terakhir.');
        }

        $user->is_active = ! $user->is_active;
        $user->save();

        $aktif = $user->is_active;

        ActivityLogger::log(
            $aktif ? 'pengguna.diaktifkan' : 'pengguna.dinonaktifkan',
            ($aktif ? 'Mengaktifkan' : 'Menonaktifkan')." akun {$user->role} {$user->name}",
            $user,
            ['email' => $user->email, 'role' => $user->role],
        );

        return back()->with('success', $aktif ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.');
    }

    /** Jumlah Super Admin aktif selain akun yang sedang disentuh. */
    private function sisaSuperAdminAktif(User $kecuali): int
    {
        return User::query()
            ->where('role', 'superadmin')
            ->where('is_active', true)
            ->where('id', '!=', $kecuali->id)
            ->count();
    }
}