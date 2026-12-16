<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     *
     * Verifikasi email tidak dipakai di aplikasi ini (akun dibuat admin dan
     * langsung terverifikasi), jadi mengganti email tidak mereset verifikasi.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());
        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Profil berhasil diperbarui.']);

        return to_route('profile.edit');
    }

    /**
     * Hapus akun sendiri dinonaktifkan: menghapus akun ikut menghapus seluruh
     * riwayat absensi dan izin. Penghapusan peserta dilakukan admin lewat menu Peserta.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        abort(403, 'Penghapusan akun sendiri tidak diizinkan.');
    }
}