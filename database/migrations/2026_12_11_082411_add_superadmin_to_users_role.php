<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement(
            "ALTER TABLE users MODIFY role ENUM('superadmin','admin','magang') NOT NULL DEFAULT 'magang'"
        );
    }

    public function down(): void
    {
        // Turunkan dulu akun superadmin agar tidak error saat enum dikembalikan
        DB::table('users')->where('role', 'superadmin')->update(['role' => 'admin']);

        DB::statement(
            "ALTER TABLE users MODIFY role ENUM('admin','magang') NOT NULL DEFAULT 'magang'"
        );
    }
};