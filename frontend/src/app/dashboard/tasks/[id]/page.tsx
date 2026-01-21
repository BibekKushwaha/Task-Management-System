"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Task } from "@/types/task";
import { getTaskById, deleteTask, toggleTask } from "@/lib/tasks";
import toast from "react-hot-toast";

export default function TaskDetailPage() {
    const params = useParams();
    const router = useRouter();
    const taskId = params.id as string;

    const [task, setTask] = useState<Task | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch task details
    useEffect(() => {
        const fetchTask = async () => {
            try {
                setLoading(true);
                setError("");
                const data = await getTaskById(taskId);
                setTask(data);
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                    toast.error(err.message);
                } else {
                    setError("Failed to load task");
                    toast.error("Failed to load task");
                }
            } finally {
                setLoading(false);
            }
        };

        if (taskId) {
            fetchTask();
        }
    }, [taskId]);

    // Handle toggle
    const handleToggle = async () => {
        if (!task) return;
        try {
            const updatedTask = await toggleTask(task.id);
            setTask(updatedTask);
            toast.success("Task status updated!");
        } catch {
            toast.error("Failed to update task status");
        }
    };

    // Handle delete
    const handleDelete = async () => {
        if (!task) return;
        if (confirm("Are you sure you want to delete this task?")) {
            try {
                await deleteTask(task.id);
                toast.success("Task deleted successfully!");
                router.push("/dashboard/tasks");
            } catch {
                toast.error("Failed to delete task");
            }
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-600">Loading task...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !task) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
                    <h2 className="text-lg font-medium">Task Not Found</h2>
                    <p className="mt-1 text-sm">{error || "The task you're looking for doesn't exist."}</p>
                    <button
                        onClick={() => router.push("/dashboard/tasks")}
                        className="mt-4 text-sm font-medium text-red-600 hover:underline"
                    >
                        ← Back to Tasks
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Back button */}
            <button
                onClick={() => router.push("/dashboard/tasks")}
                className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Tasks
            </button>

            {/* Task Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h1 className="text-xl font-bold text-gray-900">{task.title}</h1>
                            <div className="mt-2 flex items-center gap-3">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${task.status === "COMPLETED"
                                        ? "bg-green-100 text-green-800"
                                        : "bg-yellow-100 text-yellow-800"
                                        }`}
                                >
                                    {task.status === "COMPLETED" ? "✓ Completed" : "⏳ Pending"}
                                </span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleToggle}
                                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Toggle Status"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </button>
                            <button
                                onClick={handleDelete}
                                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Task"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="px-6 py-4">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">
                        {task.description || "No description provided."}
                    </p>
                </div>

                {/* Metadata */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-gray-500">Created</span>
                            <p className="text-gray-900 font-medium">
                                {new Date(task.createdAt).toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <span className="text-gray-500">Last Updated</span>
                            <p className="text-gray-900 font-medium">
                                {new Date(task.updatedAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
