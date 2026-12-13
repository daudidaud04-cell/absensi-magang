<?php

namespace App\Http\Controllers\Admin;

use App\Exports\LaporanIndividuExport;
use App\Exports\RekapPesertaExport;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class PesertaExportController extends Controller
{
    public function rekap(Request $r)
    {
        $peserta = $this->peserta($r);

        ActivityLogger::log('ekspor.rekap_peserta', "Mengunduh rekap {$peserta->count()} peserta (Excel)", null, [
            'status' => $r->query('status', 'aktif'),
            'level' => $r->query('level', 'semua'),
            'lokasi' => $r->query('location', 'semua'),
        ]);

        return Excel::download(
            new RekapPesertaExport($peserta),
            'rekap-peserta-' . today()->format('Y-m-d') . '.xlsx'
        );
    }

    public function individu(User $user)
    {
        abort_unless($user->role === 'magang', 404);

        ActivityLogger::log('ekspor.laporan_individu', "Mengunduh laporan {$user->name} (Excel)", $user);

        return Excel::download(
            new LaporanIndividuExport($user),
            'laporan-' . str($user->name)->slug() . '-' . today()->format('Y-m-d') . '.xlsx'
        );
    }

    private function peserta(Request $r)
    {
        $status = $r->query('status', 'aktif');   // aktif | alumni | semua
        $level  = $r->query('level', 'semua');    // semua | smk | perguruan_tinggi
        $q      = trim((string) $r->query('q', ''));
        $lokasi = trim((string) $r->query('location', 'semua'));

        return User::where('role', 'magang')
            ->with('location:id,name')
            ->when($level === 'smk', fn ($x) => $x->whereRaw('LOWER(education_level) IN (?, ?)', ['smk', 'sma']))
            ->when($level === 'perguruan_tinggi', fn ($x) => $x->where(fn ($w) => $w
                ->whereNull('education_level')
                ->orWhereRaw('LOWER(education_level) NOT IN (?, ?)', ['smk', 'sma'])))
            ->when($q !== '', fn ($x) => $x->where(fn ($w) => $w
                ->where('name', 'like', "%{$q}%")
                ->orWhere('email', 'like', "%{$q}%")
                ->orWhere('instansi', 'like', "%{$q}%")))
            ->when($lokasi !== '' && $lokasi !== 'semua', fn ($x) => $x->whereHas('location', fn ($l) => $l->where('name', $lokasi)))
            ->orderBy('name')
            ->get()
            // status_magang adalah accessor, jadi disaring setelah data diambil
            ->when($status !== 'semua', fn ($c) => $c->filter(fn ($u) => $u->status_magang === $status))
            ->values();
    }
}