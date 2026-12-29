<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Closure;
use Google\Client;
use Google\Service\Drive;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use League\Flysystem\Filesystem;
use Masbug\Flysystem\GoogleDriveAdapter;
use RuntimeException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureGoogleDrive();
    }

    /**
     * Daftarkan driver "google" untuk menyimpan backup di Google Drive.
     */
    protected function configureGoogleDrive(): void
    {
        Storage::extend('google', function ($app, array $config): FilesystemAdapter {
            $client = new Client();
            $client->setClientId($config['clientId']);
            $client->setClientSecret($config['clientSecret']);

            $token = $client->fetchAccessTokenWithRefreshToken($config['refreshToken']);

            // Hentikan dengan pesan yang jelas kalau Google menolak.
            if (isset($token['error'])) {
                throw new RuntimeException(
                    'Google menolak token: '.$token['error'].' - '.($token['error_description'] ?? 'tanpa keterangan')
                );
            }

            $adapter = new GoogleDriveAdapter(new Drive($client), $config['folder']);

            return new FilesystemAdapter(new Filesystem($adapter), $adapter, $config);
        });
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        // Aturan kata sandi: minimal 8 karakter, diawali huruf besar,
        // dan mengandung minimal 1 simbol (misalnya # ! *).
        Password::defaults(fn (): Password => Password::min(8)->rules([
            function (string $attribute, mixed $value, Closure $fail): void {
                if (! preg_match('/^\p{Lu}/u', (string) $value)) {
                    $fail('Kata sandi harus diawali huruf besar.');
                }
            },
            function (string $attribute, mixed $value, Closure $fail): void {
                if (! preg_match('/[^\p{L}\p{N}\s]/u', (string) $value)) {
                    $fail('Kata sandi harus mengandung minimal 1 simbol, misalnya # ! atau *.');
                }
            },
        ]));
    }
}