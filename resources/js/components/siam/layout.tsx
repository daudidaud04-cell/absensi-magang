import { Head, usePage } from '@inertiajs/react';
import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

type Flash = { success?: string | null; error?: string | null };
type Toast = { type: 'success' | 'error'; text: string };

const ANIMASI = 300; // lama animasi geser masuk/keluar (ms)

export default function SiamLayout({ title, children }: { title: string; children: ReactNode }) {
    const flash = (usePage().props as { flash?: Flash }).flash;

    const [toast, setToast] = useState<Toast | null>(null);
    const [masuk, setMasuk] = useState(false); // true = toast sudah di posisi akhir (tampil)
    const timerHapus = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    const durasi = toast?.type === 'error' ? 10000 : 6000;

    const tutup = useCallback(() => {
        setMasuk(false); // animasi keluar: geser ke kanan
        clearTimeout(timerHapus.current);
        timerHapus.current = setTimeout(() => setToast(null), ANIMASI);
    }, []);

    // Objek flash baru di setiap respons Inertia, jadi pesan yang sama tetap tampil lagi
    useEffect(() => {
        const baru: Toast | null = flash?.error
            ? { type: 'error', text: flash.error }
            : flash?.success
              ? { type: 'success', text: flash.success }
              : null;

        if (!baru) {
            return;
        }

        clearTimeout(timerHapus.current);
        setToast(baru);
        setMasuk(false);

        // jeda singkat supaya posisi awal (di luar layar) sempat dirender sebelum digeser masuk
        const t = setTimeout(() => setMasuk(true), 30);

        return () => clearTimeout(t);
    }, [flash]);

    // Hilang otomatis
    useEffect(() => {
        if (!toast) {
            return;
        }

        const t = setTimeout(tutup, durasi);

        return () => clearTimeout(t);
    }, [toast, durasi, tutup]);

    const error = toast?.type === 'error';

    return (
        <>
            <Head title={title} />

            {toast && (
                <div className="pointer-events-none fixed top-4 right-4 z-50 w-full max-w-sm px-4 sm:px-0">
                    <div
                        role={error ? 'alert' : 'status'}
                        style={{ transitionDuration: `${ANIMASI}ms` }}
                        className={`pointer-events-auto overflow-hidden rounded-xl border bg-background shadow-lg transition-all ease-out ${
                            masuk ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                        } ${error ? 'border-red-500/50' : 'border-emerald-500/50'}`}
                    >
                        <div className="flex items-start gap-3 px-4 py-3 text-sm">
                            {error ? (
                                <XCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
                            ) : (
                                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                            )}

                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{error ? 'Gagal' : 'Berhasil'}</p>
                                <p className="mt-0.5 break-words text-muted-foreground">{toast.text}</p>
                            </div>

                            <button type="button" onClick={tutup} aria-label="Tutup" className="shrink-0 opacity-70 hover:opacity-100">
                                <X className="size-4" />
                            </button>
                        </div>

                        {/* Garis waktu yang menyusut */}
                        <div className="h-1 w-full bg-muted">
                            <div
                                style={{ transitionDuration: `${durasi}ms` }}
                                className={`h-full transition-[width] ease-linear ${error ? 'bg-red-500' : 'bg-emerald-500'} ${
                                    masuk ? 'w-0' : 'w-full'
                                }`}
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="mx-auto w-full max-w-[1400px] space-y-5 px-4 py-6 md:px-6 lg:px-8">{children}</div>
        </>
    );
}