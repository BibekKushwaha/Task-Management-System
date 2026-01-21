"use client";

import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean;
    loadingText?: string;
    variant?: "login" | "signup" | "primary";
}

export default function Button({
    loading = false,
    loadingText = "Loading...",
    variant = "primary",
    children,
    className,
    ...props
}: ButtonProps) {
    const baseStyles =
        "w-full rounded-lg px-4 py-2 font-medium transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2";

    const colorVariants = {
        login:
            "bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500",
        signup:
            "bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500",
        primary:
            "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    };

    return (
        <button
            {...props}
            disabled={loading || props.disabled}
            className={clsx(baseStyles, colorVariants[variant], className)}
        >
            {loading ? loadingText : children}
        </button>
    );
}

