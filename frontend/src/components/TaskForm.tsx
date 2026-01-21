"use client";

import { useState } from "react";
import type { Task, TaskStatus } from "@/types/task";
import Input from "./Input";
import Button from "./Button";

interface TaskFormContentProps {
    onClose: () => void;
    onSubmit: (data: { title: string; description: string; status?: TaskStatus }) => void;
    task?: Task | null;
    loading?: boolean;
}

function TaskFormContent({ onClose, onSubmit, task, loading = false }: TaskFormContentProps) {
    // Initialize state from task (this runs fresh each time due to key prop)
    const [title, setTitle] = useState(task?.title || "");
    const [description, setDescription] = useState(task?.description || "");
    const [status, setStatus] = useState<TaskStatus>(task?.status || "PENDING");
    const [error, setError] = useState("");

    const isEditMode = !!task;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!title.trim()) {
            setError("Title is required");
            return;
        }

        onSubmit({
            title: title.trim(),
            description: description.trim(),
            ...(isEditMode && { status }),
        });
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 transition-opacity"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 transform transition-all">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-xl font-semibold text-gray-900">
                            {isEditMode ? "Edit Task" : "Add New Task"}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input
                            label="Title"
                            type="text"
                            placeholder="Enter task title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            error={error}
                        />

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">
                                Description (optional)
                            </label>
                            <textarea
                                placeholder="Enter task description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                            />
                        </div>

                        {isEditMode && (
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={loading}
                                loadingText={isEditMode ? "Saving..." : "Creating..."}
                                className="flex-1"
                            >
                                {isEditMode ? "Save Changes" : "Create Task"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

interface TaskFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { title: string; description: string; status?: TaskStatus }) => void;
    task?: Task | null;
    loading?: boolean;
}

// Wrapper component that uses key to reset form state when task changes
export default function TaskForm({ isOpen, onClose, onSubmit, task, loading }: TaskFormProps) {
    if (!isOpen) return null;

    // Using key to force remount when task changes, which resets all form state
    const formKey = task?.id || "new";

    return (
        <TaskFormContent
            key={formKey}
            onClose={onClose}
            onSubmit={onSubmit}
            task={task}
            loading={loading}
        />
    );
}
