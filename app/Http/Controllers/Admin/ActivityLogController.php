<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ActivityLogController extends Controller
{
    private const PER_HALAMAN = [10, 25, 50, 100];

    public function index(Request $request)
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'aksi' => ['nullable', 'string', 'max:60'],
            'admin' => ['nullable', 'integer'],
            'dari' => ['nullable', 'date'],
            'sampai' => ['nullable', 'date'],
            'per_page' => ['nullable', 'integer', Rule::in(self::PER_HALAMAN)],
        ]);

        $perPage = (int) ($filters['per_page'] ?? 25);

        $logs = ActivityLog::query()
            ->when($filters['q'] ?? null, function ($q, $key) {
                $q->where(fn ($w) => $w
                    ->where('description', 'like', "%{$key}%")
                    ->orWhere('subject_label', 'like', "%{$key}%")
                    ->orWhere('user_name', 'like', "%{$key}%"));
            })
            ->when($filters['aksi'] ?? null, fn ($q, $v) => $q->where('action', 'like', $v.'.%'))
            ->when($filters['admin'] ?? null, fn ($q, $v) => $q->where('user_id', $v))
            ->when($filters['dari'] ?? null, fn ($q, $v) => $q->whereDate('created_at', '>=', $v))
            ->when($filters['sampai'] ?? null, fn ($q, $v) => $q->whereDate('created_at', '<=', $v))
            ->latest('created_at')
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (ActivityLog $l) => [
                'id' => $l->id,
                'waktu' => $l->created_at->format('Y-m-d H:i:s'),
                'admin' => $l->user_name ?? '–',
                'action' => $l->action,
                'description' => $l->description,
                'subject_label' => $l->subject_label,
                'properties' => $l->properties,
                'ip' => $l->ip_address,
            ]);

        return Inertia::render('admin/log', [
            'logs' => $logs,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'aksi' => $filters['aksi'] ?? '',
                'admin' => $filters['admin'] ?? '',
                'dari' => $filters['dari'] ?? '',
                'sampai' => $filters['sampai'] ?? '',
                'per_page' => $perPage,
            ],
            'perHalaman' => self::PER_HALAMAN,
            'admins' => $this->daftarAdmin(),
            // Kelompok aksi (awalan sebelum titik)
            'kelompok' => [
                ['auth', 'Login / Logout'],
                ['peserta', 'Peserta'],
                ['izin', 'Izin / Sakit'],
                ['absen_manual', 'Absen manual'],
                ['absensi', 'Tanda absensi'],
                ['sertifikat', 'Sertifikat'],
                ['jadwal', 'Jadwal kerja'],
                ['lokasi', 'Lokasi'],
                ['pengaturan', 'Pengaturan kantor'],
                ['libur', 'Hari libur'],
                ['pengguna', 'Kelola pengguna'],
                ['ekspor', 'Unduhan / ekspor'],
            ],
        ]);
    }

    /** Semua akun admin saat ini, ditambah pelaku lama yang masih ada di log */
    private function daftarAdmin(): Collection
    {
        $akun = User::query()
            ->whereIn('role', ['admin', 'superadmin'])
            ->orderBy('name')
            ->get(['id', 'name']);

        $lama = ActivityLog::query()
            ->whereNotNull('user_id')
            ->whereNotIn('user_id', $akun->pluck('id'))
            ->orderByDesc('id')
            ->get(['user_id', 'user_name'])
            ->unique('user_id') // satu akun satu baris, pakai nama terakhir
            ->sortBy('user_name')
            ->map(fn ($a) => ['id' => $a->user_id, 'name' => "{$a->user_name} (akun lama)"]);

        return $akun
            ->map(fn ($u) => ['id' => $u->id, 'name' => $u->name])
            ->toBase()
            ->concat($lama)
            ->values();
    }
}