import PasswordInput from '@/components/siam/password-input';
import SiamLayout from '@/components/siam/layout';
import { fieldCls, focusRing, PageHeader, Panel, rowBtn } from '@/components/siam/kit';
import { router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Power } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

type Role = 'admin' | 'superadmin';

type Row = {
    id: number;
    name: string;
    email: string;
    role: Role;
    aktif: boolean;
    dibuat: string | null;
};

type Props = { users: Row[] };

const labelRole: Record<Role, string> = { admin: 'Admin', superadmin: 'Super Admin' };

const kosong = { name: '', email: '', password: '', password_confirmation: '', role: 'admin' as Role };

export default function Pengguna({ users }: Props) {
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;

    // null = form tertutup, 'tambah' = form tambah, angka = id akun yang diubah
    const [mode, setMode] = useState<'tambah' | number | null>(null);

    // Akun yang sedang menunggu konfirmasi aktif/nonaktif
    const [konfirmasi, setKonfirmasi] = useState<Row | null>(null);
    const [memproses, setMemproses] = useState(false);

    const form = useForm(kosong);

    const sendiri = typeof mode === 'number' && mode === auth.user.id;

    // Tutup modal dengan tombol Escape
    useEffect(() => {
        if (!konfirmasi) {
            return;
        }

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !memproses) {
                setKonfirmasi(null);
            }
        };

        window.addEventListener('keydown', onKey);

        return () => window.removeEventListener('keydown', onKey);
    }, [konfirmasi, memproses]);

    const tutup = () => {
        setMode(null);
        form.setData(kosong);
        form.clearErrors();
    };

    const mulaiTambah = () => {
        form.setData(kosong);
        form.clearErrors();
        setMode('tambah');
    };

    const mulaiEdit = (u: Row) => {
        form.setData({ name: u.name, email: u.email, password: '', password_confirmation: '', role: u.role });
        form.clearErrors();
        setMode(u.id);
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();

        const opsi = { preserveScroll: true, onSuccess: tutup };

        if (mode === 'tambah') {
            form.post('/admin/pengguna', opsi);
        } else if (typeof mode === 'number') {
            form.put(`/admin/pengguna/${mode}`, opsi);
        }
    };

    const jalankanStatus = () => {
        if (!konfirmasi) {
            return;
        }

        router.patch(
            `/admin/pengguna/${konfirmasi.id}/status`,
            {},
            {
                preserveScroll: true,
                onStart: () => setMemproses(true),
                onFinish: () => {
                    setMemproses(false);
                    setKonfirmasi(null);
                },
            },
        );
    };

    return (
        <SiamLayout title="Kelola Pengguna">
            <div className="space-y-5">
                <PageHeader
                    title="Kelola Pengguna"
                    subtitle={`${users.length} akun Admin dan Super Admin. Akun peserta dikelola di menu Peserta.`}
                />

                {mode !== null && (
                    <Panel>
                        <h2 className="mb-3 text-sm font-semibold">{mode === 'tambah' ? 'Tambah akun' : 'Ubah akun'}</h2>

                        <form onSubmit={kirim} className="grid gap-3 sm:grid-cols-2">
                            <div>
                                <input
                                    value={form.data.name}
                                    onChange={(e) => form.setData('name', e.target.value)}
                                    placeholder="Nama lengkap"
                                    className={fieldCls}
                                    required
                                />
                                {form.errors.name && <p className="mt-1 text-xs text-red-600">{form.errors.name}</p>}
                            </div>

                            <div>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    placeholder="Email"
                                    className={fieldCls}
                                    required
                                />
                                {form.errors.email && <p className="mt-1 text-xs text-red-600">{form.errors.email}</p>}
                            </div>

                            <div>
                                <PasswordInput
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    placeholder={mode === 'tambah' ? 'Kata sandi' : 'Kata sandi baru (kosongkan jika tidak diubah)'}
                                    className={fieldCls}
                                    required={mode === 'tambah'}
                                    autoComplete="new-password"
                                />
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Minimal 8 karakter, diawali huruf besar, dan memuat minimal 1 simbol (misalnya # ! atau *).
                                </p>
                                {form.errors.password && <p className="mt-1 text-xs text-red-600">{form.errors.password}</p>}
                            </div>

                            <div>
                                <PasswordInput
                                    value={form.data.password_confirmation}
                                    onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                    placeholder="Ulangi kata sandi"
                                    className={fieldCls}
                                    required={mode === 'tambah' || form.data.password !== ''}
                                    autoComplete="new-password"
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <select
                                    value={form.data.role}
                                    onChange={(e) => form.setData('role', e.target.value as Role)}
                                    className={fieldCls}
                                    disabled={sendiri}
                                >
                                    <option value="admin">Admin</option>
                                    <option value="superadmin">Super Admin</option>
                                </select>
                                {sendiri && <p className="mt-1 text-xs text-muted-foreground">Role akun sendiri tidak dapat diubah.</p>}
                                {form.errors.role && <p className="mt-1 text-xs text-red-600">{form.errors.role}</p>}
                            </div>

                            <div className="flex gap-2 sm:col-span-2">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={`inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50 ${focusRing}`}
                                >
                                    {mode === 'tambah' ? 'Tambah akun' : 'Simpan perubahan'}
                                </button>

                                <button type="button" onClick={tutup} className={rowBtn}>
                                    Batal
                                </button>
                            </div>
                        </form>
                    </Panel>
                )}

                <Panel>
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 className="text-sm font-semibold">Daftar akun</h2>

                        {mode === null && (
                            <button
                                type="button"
                                onClick={mulaiTambah}
                                className={`inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 ${focusRing}`}
                            >
                                <Plus className="size-4" />
                                Tambah akun
                            </button>
                        )}
                    </div>

                    <ul className="divide-y rounded-xl border">
                        {users.map((u) => (
                            <li key={u.id} className={`flex flex-wrap items-center gap-3 p-3 text-sm ${u.aktif ? '' : 'bg-muted/40'}`}>
                                <div className={`min-w-0 flex-1 ${u.aktif ? '' : 'opacity-60'}`}>
                                    <p className="font-medium break-words">
                                        {u.name}
                                        {u.id === auth.user.id && <span className="ml-2 text-xs text-muted-foreground">(Anda)</span>}
                                    </p>
                                    <p className="text-xs text-muted-foreground break-all">{u.email}</p>
                                </div>

                                {!u.aktif && (
                                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-gray-700 ring-1 ring-gray-200">
                                        Nonaktif
                                    </span>
                                )}

                                <span
                                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
                                        u.role === 'superadmin'
                                            ? 'bg-purple-100 text-purple-800 ring-1 ring-purple-200'
                                            : 'bg-blue-100 text-blue-800 ring-1 ring-blue-200'
                                    }`}
                                >
                                    {labelRole[u.role]}
                                </span>

                                <div className="flex gap-2">
                                    <button type="button" onClick={() => mulaiEdit(u)} className={rowBtn}>
                                        <Pencil className="size-4" />
                                        Edit
                                    </button>

                                    {u.id !== auth.user.id && (
                                        <button type="button" onClick={() => setKonfirmasi(u)} className={rowBtn}>
                                            <Power className="size-4" />
                                            {u.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>

            {konfirmasi && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => !memproses && setKonfirmasi(null)}
                    role="presentation"
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="judul-konfirmasi"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                    >
                        <div
                            className={`mb-4 flex size-14 items-center justify-center rounded-full ${
                                konfirmasi.aktif ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                            }`}
                        >
                            <Power className="size-6" />
                        </div>

                        <h3 id="judul-konfirmasi" className="text-lg font-semibold">
                            {konfirmasi.aktif ? 'Nonaktifkan akun?' : 'Aktifkan akun?'}
                        </h3>

                        <p className="mt-2 text-sm text-muted-foreground">
                            <span className="font-semibold text-foreground">{konfirmasi.name}</span> ({konfirmasi.email}){' '}
                            {konfirmasi.aktif
                                ? 'tidak akan bisa login sampai diaktifkan kembali. Data dan riwayatnya tetap tersimpan.'
                                : 'akan bisa login kembali.'}
                        </p>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setKonfirmasi(null)}
                                disabled={memproses}
                                className={`inline-flex h-10 items-center rounded-lg border bg-white px-4 text-sm font-medium transition hover:bg-muted disabled:opacity-50 ${focusRing}`}
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={jalankanStatus}
                                disabled={memproses}
                                className={`inline-flex h-10 items-center rounded-lg px-4 text-sm font-semibold text-white transition disabled:opacity-50 ${
                                    konfirmasi.aktif ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                                } ${focusRing}`}
                            >
                                {memproses ? 'Memproses...' : konfirmasi.aktif ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </SiamLayout>
    );
}