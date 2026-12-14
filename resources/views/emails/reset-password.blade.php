<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Atur Ulang Kata Sandi</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f5f7; font-family:Arial, Helvetica, sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f5f7;">
        <tr>
            <td align="center" style="padding:24px 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:#ffffff; border-radius:12px;">
                    <tr>
                        <td align="center" style="padding:28px 24px 20px; border-bottom:4px solid #ea580c;">
                            @if (file_exists(public_path('images/logo-ptsi.png')))
                                <img src="{{ $message->embed(public_path('images/logo-ptsi.png')) }}" alt="Logo PTSI" width="160" style="display:block; width:160px; height:auto; border:0;">
                            @else
                                <span style="font-size:24px; font-weight:bold; color:#ea580c;">PTSI</span>
                            @endif
                            <p style="margin:12px 0 0; font-size:13px; color:#64748b;">Sistem Absensi Magang</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 28px 8px; color:#334155; font-size:15px; line-height:1.6;">
                            <h1 style="margin:0 0 16px; font-size:20px; color:#0f172a;">Permintaan Atur Ulang Kata Sandi</h1>
                            <p style="margin:0 0 12px;">Halo, <strong>{{ $nama }}</strong>.</p>
                            <p style="margin:0 0 12px;">
                                Kami menerima permintaan untuk mengganti kata sandi akun <strong>Absensi Magang PTSI</strong>
                                yang terdaftar dengan email <strong>{{ $email }}</strong>.
                            </p>
                            <p style="margin:0;">Tekan tombol di bawah ini untuk membuat kata sandi baru.</p>
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding:20px 28px;">
                            <a href="{{ $url }}" style="display:inline-block; background-color:#ea580c; color:#ffffff; text-decoration:none; font-size:15px; font-weight:bold; padding:14px 32px; border-radius:999px;">
                                Buat Kata Sandi Baru
                            </a>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:0 28px 24px; color:#334155; font-size:14px; line-height:1.6;">
                            <div style="background-color:#fff7ed; border-radius:8px; padding:14px 16px;">
                                Tautan ini berlaku selama <strong>{{ $menit }} menit</strong>.
                                Jika kamu tidak meminta penggantian kata sandi, abaikan email ini. Kata sandimu tidak akan berubah.
                                Jangan teruskan email ini kepada siapa pun.
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 28px 28px; border-top:1px solid #e2e8f0; color:#94a3b8; font-size:12px; line-height:1.6;">
                            Kalau tombol tidak bisa ditekan, salin alamat berikut ke browser:<br>
                            <a href="{{ $url }}" style="color:#ea580c; word-break:break-all;">{{ $url }}</a>
                            <p style="margin:16px 0 0;">Email ini dikirim otomatis, mohon tidak dibalas.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>