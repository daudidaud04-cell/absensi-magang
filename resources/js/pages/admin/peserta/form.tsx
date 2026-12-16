import PasswordInput from '@/components/siam/password-input';
import SiamLayout from '@/components/siam/layout';
import { btnCls, Card, Field, inputCls } from '@/components/siam/ui';
import { Link, useForm } from '@inertiajs/react';

type Peserta = {
    id: number;
    name: string;
    email: string;
    nim_nis: string | null;
    phone: string | null;
    instansi: string | null;
    pembimbing: string | null;
    start_date: string | null;
    end_date: string | null;
    education_level: string | null;
    major: string | null;
    location_id: number | null;
    school_supervisor: string | null;
    guardian_phone: string | null;
    letter_number: string | null;
    certificate_number: string | null;
    certificate_date: string | null;
};

type Option = { id: number; name: string };

type Key =
    | 'name'
    | 'email'
    | 'password'
    | 'education_level'
    | 'nim_nis'
    | 'phone'
    | 'guardian_phone'
    | 'instansi'
    | 'major'
    | 'location_id'
    | 'pembimbing'
    | 'school_supervisor'
    | 'letter_number'
    | 'start_date'
    | 'end_date'
    | 'certificate_number'
    | 'certificate_date';

type FieldDef = {
    key: Key;
    label: string;
    type?: string;
    options?: [string, string][];
    hide?: boolean;
    required?: boolean; // menandai kolom wajib dengan tanda *
    onChangeExtra?: () => void;
};

const toOptions = (items: Option[]): [string, string][] => [['', '- pilih -'], ...items.map((o): [string, string] => [String(o.id), o.name])];

// KEDUANYA: satu komponen ini dipakai untuk halaman Tambah DAN Edit.
// - TAMBAH: prop `peserta` = null
// - EDIT  : prop `peserta` = data peserta yang dipilih
export default function PesertaForm({
    peserta,
    locations,
}: {
    peserta: Peserta | null;
    locations: Option[];
}) {
    // Nilai awal form:
    // - TAMBAH (peserta null)  -> semua kosong ('')
    // - EDIT (peserta ada)     -> terisi dari data peserta
    // Password selalu kosong di kedua mode (edit: kosong = tidak diubah)
    const form = useForm<Record<Key, string>>({
        name: peserta?.name ?? '',
        email: peserta?.email ?? '',
        password: '',
        education_level: peserta?.education_level ?? 'perguruan_tinggi',
        nim_nis: peserta?.nim_nis ?? '',
        phone: peserta?.phone ?? '',
        guardian_phone: peserta?.guardian_phone ?? '',
        instansi: peserta?.instansi ?? '',
        major: peserta?.major ?? '',
        location_id: peserta?.location_id ? String(peserta.location_id) : '',
        pembimbing: peserta?.pembimbing ?? '',
        school_supervisor: peserta?.school_supervisor ?? '',
        letter_number: peserta?.letter_number ?? '',
        start_date: peserta?.start_date ?? '',
        end_date: peserta?.end_date ?? '',
        certificate_number: peserta?.certificate_number ?? '',
        certificate_date: peserta?.certificate_date ?? '',
    });

    const smk = form.data.education_level === 'smk';

    const fields: FieldDef[] = [
        { key: 'name', label: 'Nama lengkap', required: true },
        { key: 'email', label: 'Email (untuk login)', type: 'email', required: true },
        // TAMBAH: password wajib. EDIT: boleh dikosongkan (tidak diubah).
        {
            key: 'password',
            label: peserta ? 'Password (kosongkan jika tidak diubah)' : 'Password',
            type: 'password',
            required: !peserta,
        },
        {
            key: 'education_level',
            label: 'Jenjang pendidikan',
            required: true,
            options: [
                ['perguruan_tinggi', 'Perguruan Tinggi'],
                ['smk', 'SMK'],
            ],
        },
        { key: 'instansi', label: smk ? 'Nama SMK' : 'Nama universitas' },
        { key: 'nim_nis', label: smk ? 'NISN' : 'NIM' },
        { key: 'major', label: smk ? 'Jurusan / kompetensi keahlian' : 'Program studi / fakultas' },
        { key: 'phone', label: 'No. HP' },
        // Hanya tampil untuk SMK, opsional
        { key: 'guardian_phone', label: 'No. HP orang tua / wali', hide: !smk },
        {
            key: 'location_id',
            label: 'Lokasi penempatan',
            required: true,
            options: toOptions(locations),
        },
        { key: 'pembimbing', label: 'Pembimbing lapangan (PTSI)' },
        { key: 'school_supervisor', label: smk ? 'Guru pembimbing' : 'Dosen pembimbing' },
        { key: 'letter_number', label: smk ? 'No. surat dari sekolah' : 'No. surat dari kampus' },
        { key: 'start_date', label: 'Tanggal mulai magang', type: 'date', required: true },
        { key: 'end_date', label: 'Tanggal selesai magang', type: 'date', required: true },
        // HANYA EDIT: dua kolom sertifikat disembunyikan saat TAMBAH (!peserta = true)
        { key: 'certificate_number', label: 'No. sertifikat', hide: !peserta },
        { key: 'certificate_date', label: 'Tanggal sertifikat', type: 'date', hide: !peserta },
    ];

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        // EDIT   : ada peserta -> kirim PUT ke /admin/peserta/{id} (update)
        if (peserta) form.put(`/admin/peserta/${peserta.id}`);
        // TAMBAH : tidak ada peserta -> kirim POST ke /admin/peserta (buat baru)
        else form.post('/admin/peserta');
    };

    return (
        // Judul halaman: 'Edit Peserta' saat EDIT, 'Tambah Peserta' saat TAMBAH
        <SiamLayout title={peserta ? 'Edit Peserta' : 'Tambah Peserta'}>
            {/* Judul kartu: sama, berganti sesuai mode */}
            <Card title={peserta ? 'Edit Peserta' : 'Tambah Peserta'}>
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
                    {/* KEDUANYA: daftar kolom dirender dari array `fields` */}
                    {fields
                        .filter((f) => !f.hide)
                        .map((f) => (
                            <Field key={f.key} label={f.required ? `${f.label} *` : f.label} error={form.errors[f.key]}>
                                {f.options ? (
                                    // Dropdown (jenjang pendidikan, lokasi)
                                    <select
                                        className={inputCls}
                                        value={form.data[f.key]}
                                        onChange={(e) => {
                                            form.setData(f.key, e.target.value);
                                            f.onChangeExtra?.();
                                        }}
                                    >
                                        {f.options.map(([value, text]) => (
                                            <option key={value} value={value}>
                                                {text}
                                            </option>
                                        ))}
                                    </select>
                                ) : f.type === 'password' ? (
                                    // Kolom password dengan tombol mata (TAMBAH & EDIT)
                                    <PasswordInput
                                        className={inputCls}
                                        value={form.data[f.key]}
                                        onChange={(e) => form.setData(f.key, e.target.value)}
                                        autoComplete="new-password"
                                    />
                                ) : (
                                    // Input teks / email / tanggal biasa
                                    <input
                                        type={f.type ?? 'text'}
                                        className={inputCls}
                                        value={form.data[f.key]}
                                        onChange={(e) => form.setData(f.key, e.target.value)}
                                    />
                                )}
                            </Field>
                        ))}
                    <div className="flex gap-2 sm:col-span-2">
                        {/* KEDUANYA: tombol Simpan, aksinya ditentukan fungsi submit di atas */}
                        <button className={btnCls} disabled={form.processing}>
                            Simpan
                        </button>
                        <Link href="/admin/peserta" className="rounded-md border px-4 py-2 text-sm">
                            Batal
                        </Link>
                    </div>
                </form>
            </Card>
        </SiamLayout>
    );
}