"use client";

import type { Task } from "@/types/task";
import Link from "next/link";

interface TaskCardProps {
    task: Task;
    onToggle: (id: string) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: string) => void;
}

export default function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
    const isCompleted = task.status === "COMPLETED";

    return (
        <div className={`bg-white rounded-xl shadow-sm border p-5 transition-all hover:shadow-md ${isCompleted ? "border-green-200 bg-green-50/30" : "border-gray-200"
            }`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Toggle checkbox */}
                    <button
                        onClick={() => onToggle(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isCompleted
                            ? "bg-green-500 border-green-500 text-white"
                            : "border-gray-300 hover:border-blue-500"
                            }`}
                        aria-label={isCompleted ? "Mark as pending" : "Mark as completed"}
                    >
                        {isCompleted && (
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        )}
                    </button>

                    <div className="flex-1 min-w-0">
                        <Link
                            href={`/dashboard/tasks/${task.id}`}
                            className={`font-medium text-gray-900 hover:text-blue-600 hover:underline truncate block ${isCompleted ? "line-through text-gray-500" : ""
                                }`}
                        >
                            {task.title}
                        </Link>
                        {task.description && (
                            <p className={`mt-1 text-sm text-gray-600 line-clamp-2 ${isCompleted ? "text-gray-400" : ""
                                }`}>
                                {task.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Status badge */}
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${isCompleted
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                    }`}>
                    {task.status}
                </span>
            </div>

            {/* Footer with actions */}
            <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                    {new Date(task.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    })}
                </span>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onEdit(task)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        aria-label="Edit task"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => onDelete(task.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label="Delete task"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
