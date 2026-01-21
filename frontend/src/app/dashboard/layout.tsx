"use client";

import AuthGuard from "@/components/AuthGuard";
import { logout } from "@/lib/auth";
import { useRouter } from "next/navigation";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/auth/login");
    };

    return (
        <AuthGuard>
            <div className="min-h-screen bg-gray-50">
                {/* Dashboard navigation header */}
                <header className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                        <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                {/* Main content area */}
                <main className="max-w-7xl mx-auto px-4 py-6">
                    {children}
                </main>
            </div>
        </AuthGuard>
    );
}