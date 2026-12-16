import { Form, Head } from '@inertiajs/react';
import { useRef } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/security';

// oxfmt-ignore
type Props = {
    passwordRules: string;
};

export default function Security(props: Props) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <Head title="Kata sandi" />

            <h1 className="sr-only">Kata sandi</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Ubah kata sandi"
                    description="Gunakan kata sandi yang panjang dan sulit ditebak agar akun Anda tetap aman"
                />

                <Form
                    {...SecurityController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    // DIUBAH: resetOnError dihapus, semua field tetap terisi
                    // saat ada error supaya mudah diperbaiki
                    resetOnSuccess
                    // DIUBAH: field yang bermasalah difokuskan dan teksnya
                    // di-blok, jadi tinggal ketik ulang
                    onError={(errors) => {
                        if (errors.password) {
                            passwordInput.current?.focus();
                            passwordInput.current?.select();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                            currentPasswordInput.current?.select();
                        }
                    }}
                    className="space-y-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="current_password">
                                    Kata sandi saat ini
                                </Label>

                                <PasswordInput
                                    id="current_password"
                                    ref={currentPasswordInput}
                                    name="current_password"
                                    className="mt-1 block w-full"
                                    autoComplete="current-password"
                                    placeholder="Kata sandi saat ini"
                                />

                                <InputError message={errors.current_password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">
                                    Kata sandi baru
                                </Label>

                                <PasswordInput
                                    id="password"
                                    ref={passwordInput}
                                    name="password"
                                    className="mt-1 block w-full"
                                    autoComplete="new-password"
                                    placeholder="Kata sandi baru"
                                    passwordrules={props.passwordRules}
                                />

                                <InputError message={errors.password} />

                                <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-slate-700">
                                    <p className="font-medium">
                                        Syarat kata sandi baru:
                                    </p>
                                    <ul className="mt-1 list-disc space-y-0.5 pl-5">
                                        <li>Minimal 8 karakter</li>
                                        <li>Diawali huruf besar</li>
                                        <li>
                                            Harus ada minimal 1 simbol,
                                            misalnya # ! atau *
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    Konfirmasi kata sandi baru
                                </Label>

                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    className="mt-1 block w-full"
                                    autoComplete="new-password"
                                    placeholder="Ulangi kata sandi baru"
                                    passwordrules={props.passwordRules}
                                />

                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-password-button"
                                >
                                    Simpan
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

Security.layout = {
    breadcrumbs: [
        {
            title: 'Kata sandi',
            href: edit(),
        },
    ],
};