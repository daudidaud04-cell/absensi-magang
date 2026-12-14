import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Selamat Datang" />
            <div className="flex min-h-screen flex-col items-center justify-center bg-orange-50 p-6 text-center">
                <h1 className="text-2xl font-bold text-slate-900">
                    Absensi Magang
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Silakan masuk untuk melanjutkan.
                </p>
                <Link
                    href={auth.user ? dashboard() : login()}
                    className="mt-6 rounded-full bg-orange-600 px-8 py-3 text-sm font-semibold text-white hover:bg-orange-700"
                >
                    {auth.user ? 'Buka Dashboard' : 'Masuk'}
                </Link>
            </div>
        </>
    );
}