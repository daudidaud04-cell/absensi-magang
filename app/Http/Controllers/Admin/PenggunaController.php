<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Validation\Rule;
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
                'dibuat' => $u->created_at?->format('Y-m-d'),
            ]);

        return Inertia::render('admin/pengguna', ['users' => $users]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::ROLES)],
        ]);

        $user = new User(Arr::only($data, ['name', 'email', 'password']));
        $user->role = $data['role'];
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
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::ROLES)],
        ]);

        if ($user->id === $request->user()->id && $data['role'] !== $user->role) {
            return back()->withErrors(['role' => 'Anda tidak dapat mengubah role akun sendiri.']);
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

    public function destroy(Request $request, User $user)
    {
        abort_unless(in_array($user->role, self::ROLES, true), 404);

        if ($user->id === $request->user()->id) {
            return back()->with('error', 'Anda tidak dapat menghapus akun sendiri.');
        }

        ActivityLogger::log(
            'pengguna.dihapus',
            "Menghapus akun {$user->role} {$user->name}",
            $user,
            ['email' => $user->email, 'role' => $user->role],
        );

        $user->delete();

        return back()->with('success', 'Akun berhasil dihapus.');
    }
}