<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Peserta yang belum punya catatan absen sampai jam 18:00 WIB ditandai alpha
Schedule::command('absensi:tandai-alpha')
    ->dailyAt('18:00')
    ->timezone('Asia/Jakarta')
    ->withoutOverlapping();

// Backup database tiap hari, setelah penandaan alpha selesai
Schedule::command('backup:run --only-db')
    ->dailyAt('19:00')
    ->timezone('Asia/Jakarta')
    ->withoutOverlapping();

// Backup lengkap (database + file) tiap hari Minggu
Schedule::command('backup:run')
    ->weeklyOn(0, '02:00')
    ->timezone('Asia/Jakarta')
    ->withoutOverlapping();

// Hapus backup lama sesuai aturan di config/backup.php
Schedule::command('backup:clean')
    ->dailyAt('03:00')
    ->timezone('Asia/Jakarta')
    ->withoutOverlapping(); 