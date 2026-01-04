// Login.jsx
import { useEffect } from "react";
import Guest from "@/Layouts/GuestLayout";
import InputError from "@/Components/InputError";
import { Head, Link, useForm } from "@inertiajs/react";
import { Label } from "@/Components/ui/label";
import { Input } from "@/Components/ui/input";
import { Checkbox } from "@/Components/ui/checkbox";
import { Button } from "@/Components/ui/button";

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    useEffect(() => {
        return () => reset("password");
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route("login"));
    };

    return (
        <>
            <Head title="Login" />

            {status && (
                <div className="mb-4 p-3 text-sm font-medium text-green-700 bg-green-100 rounded-lg">
                    {status}
                </div>
            )}

            <h1 className="text-2xl font-bold text-center text-amber-900 mb-6">
                Welcome Back
            </h1>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="text"
                        name="email"
                        value={data.email}
                        autoComplete="email"
                        autoFocus
                        onChange={(e) => setData("email", e.target.value)}
                        className="mt-1 block w-full"
                        placeholder="you@example.com"
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="current-password"
                        onChange={(e) => setData("password", e.target.value)}
                        className="mt-1 block w-full"
                        placeholder="••••••••"
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="flex items-center justify-between">
                    <Label className="flex items-center space-x-2">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onCheckedChange={(value) =>
                                setData("remember", value)
                            }
                        />
                        <span className="text-sm text-gray-600">
                            Remember me
                        </span>
                    </Label>

                    {canResetPassword && (
                        <Link
                            href={route("password.request")}
                            className="text-sm text-amber-700 hover:text-amber-900 font-medium"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <Button
                    className="w-full bg-amber-800 hover:bg-amber-900 text-white font-semibold py-2 rounded-lg"
                    disabled={processing}
                >
                    Log in
                </Button>

                {/* Register link */}
                {/* <p className="text-center text-sm text-gray-500">
                    Don't have an account?{" "}
                    <Link
                        href={route("register")}
                        className="text-amber-700 hover:text-amber-900 font-medium"
                    >
                        Sign up
                    </Link>
                </p> */}
            </form>
        </>
    );
}

Login.layout = (page) => <Guest>{page}</Guest>;
