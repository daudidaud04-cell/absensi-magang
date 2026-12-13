<?php

namespace App\Listeners;

use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Mencatat login, logout, dan login gagal untuk admin/superadmin.
 * Peserta magang tidak dicatat, karena login mereka setiap hari akan memenuhi log.
 */
class CatatAktivitasAuth
{
    /** Percobaan gagal ke berapa (dalam satu jendela waktu) yang dicatat */
    private const DICATAT_PADA = [1, 5, 10];

    /** Jendela hitung percobaan gagal per akun + IP */
    private const JENDELA_MENIT = 15;

    /** Batas baris log login gagal per akun, per jam, dari semua IP */
    private const MAKS_LOG_PER_JAM = 10;

    public function handleLogin(Login $event): void
    {
        $user = $event->user;

        if (! $user instanceof User || ! $user->isAdmin()) {
            return;
        }

        // Login berhasil: hitungan gagal untuk akun + IP ini dimulai dari nol lagi
        Cache::forget($this->kunciPercobaan($user->email));

        // Masuk otomatis lewat cookie "ingat saya" (sesi habis) bukan login baru
        $guard = Auth::guard($event->guard);

        if (method_exists($guard, 'viaRemember') && $guard->viaRemember()) {
            return;
        }

        ActivityLogger::log(
            'auth.login',
            "Login: {$user->name} ({$user->role})",
            null,
            $this->rincian($user),
            $user,
        );
    }

    public function handleLogout(Logout $event): void
    {
        $user = $event->user;

        if (! $user instanceof User || ! $user->isAdmin()) {
            return;
        }

        ActivityLogger::log(
            'auth.logout',
            "Logout: {$user->name} ({$user->role})",
            null,
            $this->rincian($user),
            $user,
        );
    }

    public function handleFailed(Failed $event): void
    {
        $user = $event->user;

        // Hanya untuk email yang benar-benar akun admin/superadmin.
        // Email asal-asalan tidak dicatat: mencegah log penuh oleh orang iseng,
        // dan mencegah password yang salah ketik di kolom email ikut tersimpan.
        if (! $user instanceof User || ! $user->isAdmin()) {
            return;
        }

        // Hitung percobaan gagal per akun + IP dalam satu jendela waktu
        $kunci = $this->kunciPercobaan($user->email);
        Cache::add($kunci, 0, now()->addMinutes(self::JENDELA_MENIT));
        $ke = Cache::increment($kunci);

        if (! in_array($ke, self::DICATAT_PADA, true)) {
            return;
        }

        // Pengaman kedua: batas total baris log per akun, termasuk dari banyak IP
        $kunciAkun = 'login-gagal-log:'.sha1(Str::lower($user->email));
        Cache::add($kunciAkun, 0, now()->addHour());

        if (Cache::increment($kunciAkun) > self::MAKS_LOG_PER_JAM) {
            return;
        }

        $berulang = $ke > 1;

        ActivityLogger::log(
            $berulang ? 'auth.login_gagal_berulang' : 'auth.login_gagal',
            $berulang
                ? "Login gagal berulang ({$ke}x dalam ".self::JENDELA_MENIT." menit) pada akun {$user->name}"
                : "Login gagal pada akun {$user->name} ({$user->role})",
            null,
            $this->rincian($user) + ['percobaan_ke' => $ke],
            $user,
        );
    }

    private function kunciPercobaan(string $email): string
    {
        return 'login-gagal:'.sha1(Str::lower($email).'|'.request()->ip());
    }

    private function rincian(User $user): array
    {
        return [
            'email' => $user->email,
            'role' => $user->role,
            'perangkat' => Str::limit((string) request()->userAgent(), 120),
        ];
    }
}