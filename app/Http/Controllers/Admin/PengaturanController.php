<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Holiday;
use App\Models\OfficeSetting;
use App\Services\ActivityLogger;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PengaturanController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/pengaturan', [
            'office' => OfficeSetting::first(),
            'holidays' => Holiday::orderBy('date')->get(),
        ]);
    }

    public function updateOffice(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'radius_meter' => ['required', 'integer', 'between:10,1000'],
            'jam_masuk' => ['required', 'date_format:H:i'],
            'jam_pulang' => ['required', 'date_format:H:i'],
            'pulang_dibuka_menit' => ['sometimes', 'required', 'integer', 'between:0,180'],
            'toleransi_terlambat_menit' => ['required', 'integer', 'between:0,120'],
            'max_gps_accuracy_meter' => ['required', 'integer', 'between:10,200'],
        ]);

        $office = OfficeSetting::first() ?? new OfficeSetting;
        $baru = ! $office->exists;

        $office->fill($data);
        $perubahan = $baru ? [] : ActivityLogger::perubahan($office);
        $office->save();

        if ($baru) {
            ActivityLogger::log('pengaturan.kantor_dibuat', 'Membuat pengaturan kantor', $office, $data);
        } elseif ($perubahan) {
            ActivityLogger::log(
                'pengaturan.kantor_diubah',
                'Mengubah pengaturan kantor ('.implode(', ', array_keys($perubahan)).')',
                $office,
                $perubahan,
            );
        }

        if ($baru) {
            return back()->with('success', 'Pengaturan kantor berhasil dibuat.');
        }

        return back()->with('success', $perubahan ? 'Pengaturan kantor berhasil diperbarui.' : 'Tidak ada perubahan.');
    }

    public function storeHoliday(Request $request)
    {
        $data = $request->validate([
            'date' => ['required', 'date', 'unique:holidays,date'],
            'name' => ['required', 'string', 'max:255'],
        ]);

        $holiday = Holiday::create($data);

        ActivityLogger::log(
            'libur.dibuat',
            "Menambah hari libur {$data['name']} ({$data['date']})",
            $holiday,
            ['date' => $data['date'], 'name' => $data['name']],
        );

        return back()->with('success', "Hari libur {$data['name']} berhasil ditambahkan.");
    }

    public function destroyHoliday(Holiday $holiday)
    {
        $nama = $holiday->name;
        $tanggal = Carbon::parse($holiday->date)->toDateString();

        $holiday->delete();

        ActivityLogger::log(
            'libur.dihapus',
            "Menghapus hari libur {$nama} ({$tanggal})",
            $holiday,
            ['date' => $tanggal, 'name' => $nama],
        );

        return back()->with('success', "Hari libur {$nama} berhasil dihapus.");
    }
}