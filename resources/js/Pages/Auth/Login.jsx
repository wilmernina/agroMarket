import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Acceso al Sistema" />

            <div className="mb-8 text-center">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white uppercase tracking-tight">
                    Bienvenido de Nuevo
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Ingresa tus credenciales para gestionar tu mercado
                </p>
            </div>

            {status && (
                <div className="mb-4 text-sm font-medium text-green-600 bg-green-50 p-3 rounded-lg border border-green-100">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-6">
                <div>
                    <InputLabel htmlFor="email" value="Correo Electrónico" className="text-xs uppercase font-bold tracking-wider text-gray-500" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full border-gray-200 focus:border-green-500 focus:ring-green-500 rounded-xl shadow-sm"
                        autoComplete="username"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="ejemplo@correo.com"
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Contraseña" className="text-xs uppercase font-bold tracking-wider text-gray-500" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full border-gray-200 focus:border-green-500 focus:ring-green-500 rounded-xl shadow-sm"
                        autoComplete="current-password"
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="••••••••"
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="flex items-center justify-between">
                    <label className="flex items-center group cursor-pointer">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            className="rounded border-gray-300 text-green-600 shadow-sm focus:ring-green-500"
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span className="ms-2 text-sm text-gray-600 dark:text-gray-400 group-hover:text-green-600 transition-colors">
                            Recordarme en este equipo
                        </span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-sm text-green-600 hover:text-green-700 font-semibold transition-colors"
                        >
                            ¿Olvidaste tu clave?
                        </Link>
                    )}
                </div>

                <div className="pt-2">
                    <PrimaryButton className="w-full justify-center py-3 text-sm font-bold rounded-xl shadow-lg shadow-green-200 dark:shadow-none hover:scale-[1.02] transition-transform" disabled={processing}>
                        <i className="fas fa-sign-in-alt mr-2"></i>
                        Entrar al Panel
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
