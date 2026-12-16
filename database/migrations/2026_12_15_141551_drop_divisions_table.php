<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('users', 'division_id')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropConstrainedForeignId('division_id');
            });
        }

        if (Schema::hasColumn('users', 'divisi')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('divisi');
            });
        }

        Schema::dropIfExists('divisions');
    }

    public function down(): void
    {
        // Fitur divisi sudah tidak dipakai, tidak ada yang dikembalikan.
    }
};