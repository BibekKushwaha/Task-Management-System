"use client";

import type { TaskStatus } from "@/types/task";

type FilterValue = TaskStatus | '';

interface FilterDropdownProps {
    value: FilterValue;
    onChange: (value: FilterValue) => void;
}

const filterOptions: { label: string; value: FilterValue }[] = [
    { label: "All Tasks", value: "" },
    { label: "Pending", value: "PENDING" },
    { label: "Completed", value: "COMPLETED" },
];

export default function FilterDropdown({ value, onChange }: FilterDropdownProps) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value as FilterValue)}
                className="appearance-none w-full sm:w-40 pl-4 pr-10 py-2.5 text-sm bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
            >
                {filterOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            {/* Dropdown arrow */}
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </div>
        </div>
    );
}
