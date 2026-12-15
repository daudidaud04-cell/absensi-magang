import { usePage } from '@inertiajs/react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type Flash = { success?: string | null; error?: string | null };
type Pesan = { tipe: 'success' | 'error'; teks: string };

const DURASI = 4000; // lama toast tampil (ms)
const ANIMASI = 300; // lama animasi geser (ms)

export default function FlashToast() {
    const { flash } = usePage<{ flash?: Flash }>().props;

    const [pesan, setPesan] = useState<Pesan | null>(null);
    const [masuk, setMasuk] = useState(false); // true = toast sedang tampil (di posisi akhir)
    const timerHapus = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const tutup = useCallback(() => {
        setMasuk(false); // jalankan animasi keluar (geser ke kanan)
        clearTimeout(timerHapus.current);
        timerHapus.current = setTimeout(() => setPesan(null), ANIMASI);
    }, []);

    // Ada pesan flash baru dari server: tampilkan dengan animasi geser masuk
    useEffect(() => {
        const teks = flash?.success ?? flash?.error;

        if (!teks) {
            return;
        }

        clearTimeout(timerHapus.current);
        setPesan({ tipe: flash?.success ? 'success' : 'error', teks });
        setMasuk(false);

        // jeda singkat supaya browser sempat merender posisi awal sebelum digeser
        const t = setTimeout(() => setMasuk(true), 30);

        return () => clearTimeout(t);
    }, [flash]);

    // Hilang otomatis
    useEffect(() => {
        if (!pesan) {
            return;
        }

        const t = setTimeout(tutup, DURASI);

        return () => clearTimeout(t);
    }, [pesan, tutup]);

    if (!pesan) {
        return null;
    }

    const sukses = pesan.tipe === 'success';

    return (
        <div className="pointer-events-none fixed top-4 right-4 z-[60] w-full max-w-sm px-4 sm:px-0" role="status" aria-live="polite">
            <div
                style={{ transitionDuration: `${ANIMASI}ms` }}
                className={`pointer-events-auto overflow-hidden rounded-xl border bg-white shadow-lg transition-all ease-out ${
                    masuk ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                } ${sukses ? 'border-green-200' : 'border-red-200'}`}
            >
                <div className="flex items-start gap-3 p-4 text-sm">
                    {sukses ? (
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green-600" />
                    ) : (
                        <XCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
                    )}

                    <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900">{sukses ? 'Berhasil' : 'Gagal'}</p>
                        <p className="mt-0.5 text-gray-600 break-words">{pesan.teks}</p>
                    </div>

                    <button type="button" onClick={tutup} aria-label="Tutup notifikasi" className="shrink-0 text-gray-400 hover:text-gray-700">
                        <X className="size-4" />
                    </button>
                </div>

                {/* Garis waktu yang menyusut */}
                <div className="h-1 w-full bg-gray-100">
                    <div
                        style={{ transitionDuration: `${DURASI}ms` }}
                        className={`h-full transition-[width] ease-linear ${sukses ? 'bg-green-500' : 'bg-red-500'} ${
                            masuk ? 'w-0' : 'w-full'
                        }`}
                    />
                </div>
            </div>
        </div>
    );
}