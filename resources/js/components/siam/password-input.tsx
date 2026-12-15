import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export default function PasswordInput({ className = '', ...props }: Props) {
    const [tampil, setTampil] = useState(false);

    return (
        <div className="relative">
            <input {...props} type={tampil ? 'text' : 'password'} className={`${className} pr-10`} />
            <button
                type="button"
                onClick={() => setTampil((v) => !v)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
                aria-label={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                tabIndex={-1}
            >
                {tampil ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
        </div>
    );
}