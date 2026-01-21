"use client";

import { useState } from "react";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { login } from "@/lib/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!email || !password) {
            setError("Email and password are required");
            return;
        }

        try {
            setLoading(true);
            await login(email, password);
            router.push("/dashboard");
        } catch {
            setError("Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center
      bg-gradient-to-br from-blue-50 to-gray-100 px-4">

            <div className="w-full max-w-md rounded-2xl bg-white
        p-8 shadow-lg">

                <h1 className="text-2xl font-bold text-gray-900">
                    Welcome back 👋
                </h1>
                <p className="mt-1 text-sm text-gray-600">
                    Sign in to manage your tasks
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <Input
                        label="Email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                        label="Password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    <Button
                        type="submit"
                        variant="login"
                        loading={loading}
                        loadingText="Signing in..."
                    >
                        Sign In
                    </Button>

                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Don’t have an account?{" "}
                    <Link href="/auth/register" className="font-medium text-blue-600 hover:underline">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    );
}
