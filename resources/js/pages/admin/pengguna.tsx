import SiamLayout from '@/components/siam/layout';
import { fieldCls, focusRing, PageHeader, Panel, rowBtn } from '@/components/siam/kit';
import { router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type Row = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'superadmin';
    dibuat: string | null;
};

type Props = { users: Row[] };

const labelRole = { admin: 'Admin', superadmin: 'Super Admin' } as const;

export default function Pengguna({ users }: Props) {
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;
    const [editId, setEditId] = useState<number | null>(null);

    const form = useForm({ name: '', email: '', password: '', role: 'admin' as 'admin' | 'superadmin' });

    const sendiri = editId !== null && editId === auth.user.id;

    const mulaiEdit = (u: Row) => {
        setEditId(u.id);
        form.setData({ name: u.name, email: u.email, password: '', role: u.role });
        form.clearErrors();
    };

    const batal = () => {
        setEditId(null);
        form.reset();
        form.clearErrors();
    };

    const kirim = (e: FormEvent) => {
        e.preventDefault();

        const opsi = { preserveScroll: true, onSuccess: batal };

        if (editId === null) {
            form.post('/admin/pengguna', opsi);
        } else {
            form.put(`/admin/pengguna/${editId}`, opsi);
        }
    };

    const hapus = (u: Row) => {
        if (!window.confirm(`Hapus akun ${u.name}? Tindakan ini tidak dapat dibatalkan.`)) {
            return;
        }

        router.delete(`/admin/pengguna/${u.id}`, { preserveScroll: true });
    };

    return (
        <SiamLayout title="Kelola Pengguna">
            <div className="space-y-5">
                <PageHeader
                    title="Kelola Pengguna"
                    subtitle={`${users.length} akun Admin dan Super Admin. Akun peserta dikelola di menu Peserta.`}
                />

                <Panel>
                    <h2 className="mb-3 text-sm font-semibold">{editId === null ? 'Tambah akun' : 'Ubah akun'}</h2>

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
                            <input
                                type="password"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                                placeholder={editId === null ? 'Kata sandi (min. 8 karakter)' : 'Kata sandi baru (kosongkan jika tidak diubah)'}
                                className={fieldCls}
                                required={editId === null}
                                autoComplete="new-password"
                            />
                            {form.errors.password && <p className="mt-1 text-xs text-red-600">{form.errors.password}</p>}
                        </div>

                        <div>
                            <select
                                value={form.data.role}
                                onChange={(e) => form.setData('role', e.target.value as 'admin' | 'superadmin')}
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
                                {editId === null ? 'Tambah akun' : 'Simpan perubahan'}
                            </button>

                            {editId !== null && (
                                <button type="button" onClick={batal} className={rowBtn}>
                                    Batal
                                </button>
                            )}
                        </div>
                    </form>
                </Panel>

                <Panel>
                    <ul className="divide-y rounded-xl border">
                        {users.map((u) => (
                            <li key={u.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                                <div className="min-w-0 flex-1">
                                    <p className="font-medium break-words">
                                        {u.name}
                                        {u.id === auth.user.id && <span className="ml-2 text-xs text-muted-foreground">(Anda)</span>}
                                    </p>
                                    <p className="text-xs text-muted-foreground break-all">{u.email}</p>
                                </div>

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
                                        <button type="button" onClick={() => hapus(u)} className={rowBtn}>
                                            <Trash2 className="size-4" />
                                            Hapus
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </SiamLayout>
    );
}