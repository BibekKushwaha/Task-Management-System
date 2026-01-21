"use client";

import { useState, useEffect, useCallback } from "react";
import type { Task, TaskStatus } from "@/types/task";
import { getTasks, createTask, updateTask, deleteTask, toggleTask } from "@/lib/tasks";
import TaskCard from "@/components/TaskCard";
import TaskForm from "@/components/TaskForm";
import SearchBar from "@/components/SearchBar";
import FilterDropdown from "@/components/FilterDropdown";
import EmptyState from "@/components/EmptyState";
import toast from "react-hot-toast";

type FilterValue = TaskStatus | '';

const PAGE_SIZE = 10;

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and filter state
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<FilterValue>("");

    // Pagination state
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    // Modal state
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    // Delete confirmation
    const [deletingId, setDeletingId] = useState<string | null>(null);

    // Fetch tasks
    const fetchTasks = useCallback(async (pageNum: number = 1, append: boolean = false) => {
        try {
            if (pageNum === 1) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }
            setError("");

            const data = await getTasks({
                search: search || undefined,
                status: filter || undefined,
                page: pageNum,
                limit: PAGE_SIZE,
            });

            if (append) {
                setTasks((prev) => [...prev, ...data]);
            } else {
                setTasks(data);
            }

            // Check if there are more tasks to load
            setHasMore(data.length === PAGE_SIZE);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
                toast.error(err.message);
            } else {
                setError("Failed to load tasks");
                toast.error("Failed to load tasks");
            }
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [search, filter]);

    // Initial fetch and refetch on filter/search change
    useEffect(() => {
        setPage(1);
        fetchTasks(1, false);
    }, [search, filter]); // eslint-disable-line react-hooks/exhaustive-deps

    // Load more handler
    const handleLoadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchTasks(nextPage, true);
    };

    // Handle create/update task
    const handleSubmit = async (data: { title: string; description: string; status?: TaskStatus }) => {
        try {
            setFormLoading(true);

            if (editingTask) {
                // Update existing task
                await updateTask(editingTask.id, {
                    title: data.title,
                    description: data.description || undefined,
                    status: data.status,
                });
                toast.success("Task updated successfully!");
            } else {
                // Create new task
                await createTask({
                    title: data.title,
                    description: data.description || undefined,
                });
                toast.success("Task created successfully!");
            }

            // Refresh task list
            setPage(1);
            await fetchTasks(1, false);

            // Close modal
            setIsFormOpen(false);
            setEditingTask(null);
        } catch {
            toast.error("Failed to save task");
        } finally {
            setFormLoading(false);
        }
    };

    // Handle toggle task
    const handleToggle = async (id: string) => {
        try {
            await toggleTask(id);
            toast.success("Task status updated!");
            setPage(1);
            await fetchTasks(1, false);
        } catch {
            toast.error("Failed to update task status");
        }
    };

    // Handle edit task
    const handleEdit = (task: Task) => {
        setEditingTask(task);
        setIsFormOpen(true);
    };

    // Handle delete task
    const handleDelete = async (id: string) => {
        if (deletingId === id) {
            // Confirm delete
            try {
                await deleteTask(id);
                toast.success("Task deleted successfully!");
                setPage(1);
                await fetchTasks(1, false);
            } catch {
                toast.error("Failed to delete task");
            } finally {
                setDeletingId(null);
            }
        } else {
            // First click - show confirmation
            setDeletingId(id);
            // Reset after 3 seconds
            setTimeout(() => setDeletingId(null), 3000);
        }
    };

    // Open add task modal
    const handleAddTask = () => {
        setEditingTask(null);
        setIsFormOpen(true);
    };

    // Close modal
    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingTask(null);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {tasks.length} {tasks.length === 1 ? "task" : "tasks"} loaded
                    </p>
                </div>

                <button
                    onClick={handleAddTask}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Task
                </button>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                    <SearchBar value={search} onChange={setSearch} />
                </div>
                <FilterDropdown value={filter} onChange={setFilter} />
            </div>

            {/* Error state */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Loading state */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-600">Loading tasks...</p>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && tasks.length === 0 && (
                <EmptyState
                    title={search || filter ? "No tasks found" : "No tasks yet"}
                    description={
                        search || filter
                            ? "Try adjusting your search or filter criteria"
                            : "Create your first task to get started"
                    }
                    action={
                        !search && !filter
                            ? { label: "Add Task", onClick: handleAddTask }
                            : undefined
                    }
                />
            )}

            {/* Task grid */}
            {!loading && !error && tasks.length > 0 && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {tasks.map((task) => (
                            <div key={task.id} className="relative">
                                <TaskCard
                                    task={task}
                                    onToggle={handleToggle}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />

                                {/* Delete confirmation overlay */}
                                {deletingId === task.id && (
                                    <div className="absolute inset-0 bg-red-500/90 rounded-xl flex items-center justify-center">
                                        <div className="text-center text-white">
                                            <p className="font-medium mb-2">Delete this task?</p>
                                            <div className="flex gap-2 justify-center">
                                                <button
                                                    onClick={() => handleDelete(task.id)}
                                                    className="px-3 py-1.5 bg-white text-red-600 rounded-lg text-sm font-medium hover:bg-gray-100"
                                                >
                                                    Yes, Delete
                                                </button>
                                                <button
                                                    onClick={() => setDeletingId(null)}
                                                    className="px-3 py-1.5 bg-red-600 text-white border border-white rounded-lg text-sm font-medium hover:bg-red-700"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Pagination - Load More Button */}
                    {hasMore && (
                        <div className="flex justify-center pt-4">
                            <button
                                onClick={handleLoadMore}
                                disabled={loadingMore}
                                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingMore ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                        Loading...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                                        </svg>
                                        Load More Tasks
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Task Form Modal */}
            <TaskForm
                isOpen={isFormOpen}
                onClose={handleCloseForm}
                onSubmit={handleSubmit}
                task={editingTask}
                loading={formLoading}
            />
        </div>
    );
}