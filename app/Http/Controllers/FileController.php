<?php

namespace App\Http\Controllers;

use App\Models\Attendance;
use App\Models\LeaveRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class FileController extends Controller
{
    public function selfie(Request $request, Attendance $attendance, string $type): BinaryFileResponse
    {
        $user = $request->user();
        abort_unless($user->isAdmin() || $attendance->user_id === $user->id, 403);
        abort_unless(in_array($type, ['in', 'out'], true), 404);

        $path = $type === 'in' ? $attendance->image_in : $attendance->image_out;
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        $file = Storage::disk('local')->path($path);

        // ?thumb=1 : kirim versi kecil (dibuat sekali, lalu dipakai ulang)
        if ($request->boolean('thumb')) {
            $thumbPath = 'thumbs/'.$path.'.jpg';

            if (! Storage::disk('local')->exists($thumbPath)) {
                $this->makeThumbnail($file, $thumbPath);
            }

            // Kalau pembuatan gagal (mis. GD tidak aktif), pakai foto asli
            if (Storage::disk('local')->exists($thumbPath)) {
                $file = Storage::disk('local')->path($thumbPath);
            }
        }

        return response()->file($file, [
            'Cache-Control' => 'private, max-age=86400',
        ]);
    }

    public function proof(Request $request, LeaveRequest $leaveRequest): BinaryFileResponse
    {
        $user = $request->user();
        abort_unless($user->isAdmin() || $leaveRequest->user_id === $user->id, 403);
        abort_unless($leaveRequest->proof_file && Storage::disk('local')->exists($leaveRequest->proof_file), 404);

        return response()->file(Storage::disk('local')->path($leaveRequest->proof_file));
    }

    /** Buat thumbnail persegi (potong tengah) ukuran $size px, format JPG. */
    private function makeThumbnail(string $source, string $destRelative, int $size = 200): void
    {
        if (! function_exists('imagecreatetruecolor')) {
            return;
        }

        $info = @getimagesize($source);

        if (! $info) {
            return;
        }

        $img = match ($info[2]) {
            IMAGETYPE_JPEG => @imagecreatefromjpeg($source),
            IMAGETYPE_PNG => @imagecreatefrompng($source),
            default => false,
        };

        if (! $img) {
            return;
        }

        $w = imagesx($img);
        $h = imagesy($img);
        $side = min($w, $h);

        $thumb = imagecreatetruecolor($size, $size);
        imagecopyresampled($thumb, $img, 0, 0, intdiv($w - $side, 2), intdiv($h - $side, 2), $size, $size, $side, $side);

        $disk = Storage::disk('local');
        $disk->makeDirectory(dirname($destRelative));
        imagejpeg($thumb, $disk->path($destRelative), 75);

        imagedestroy($img);
        imagedestroy($thumb);
    }
}