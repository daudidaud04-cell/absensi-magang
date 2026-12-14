<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\ServiceProvider;

class EmailServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        ResetPassword::toMailUsing(function (object $notifiable, string $token) {
            $email = $notifiable->getEmailForPasswordReset();

            return (new MailMessage)
                ->subject('Atur Ulang Kata Sandi - Absensi Magang PTSI')
                ->view('emails.reset-password', [
                    'nama' => $notifiable->name ?? 'Pengguna',
                    'email' => $email,
                    'url' => url(route('password.reset', ['token' => $token, 'email' => $email], false)),
                    'menit' => config('auth.passwords.'.config('auth.defaults.passwords').'.expire'),
                ]);
        });
    }
}