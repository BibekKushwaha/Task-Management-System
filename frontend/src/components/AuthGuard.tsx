"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/auth";

interface AuthGuardProps {
    children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
    const router = useRouter();
    const hasCheckedAuth = useRef(false);

    // Check auth status synchronously on first render
    const isAuth = typeof window !== "undefined" ? isAuthenticated() : false;

    useEffect(() => {
        // Only redirect once
        if (!hasCheckedAuth.current) {
            hasCheckedAuth.current = true;
            if (!isAuth) {
                router.push("/auth/login");
            }
        }
    }, [isAuth, router]);

    // If not authenticated, show loading while redirect happens
    if (!isAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-600">Redirecting to login...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
