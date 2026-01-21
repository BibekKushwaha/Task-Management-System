import { apiFetch } from './api';
import type { Task, CreateTaskInput, UpdateTaskInput, GetTasksParams } from '@/types/task';

// Fetch tasks with optional pagination, filtering, and search
export async function getTasks(params: GetTasksParams = {}): Promise<Task[]> {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.status) searchParams.set('status', params.status);
    if (params.search) searchParams.set('search', params.search);

    const queryString = searchParams.toString();
    const endpoint = `/tasks${queryString ? `?${queryString}` : ''}`;

    return apiFetch<Task[]>(endpoint, {
        method: 'GET',
    });
}

// Get a single task by ID
export async function getTaskById(id: string): Promise<Task> {
    return apiFetch<Task>(`/tasks/${id}`, {
        method: 'GET',
    });
}

// Create a new task - POST /tasks
export async function createTask(data: CreateTaskInput): Promise<Task> {
    return apiFetch<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify(data),
    });
}

// Update an existing task - PATCH /tasks/:id
export async function updateTask(id: string, data: UpdateTaskInput): Promise<Task> {
    return apiFetch<Task>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
    });
}

// Delete a task - DELETE /tasks/:id
export async function deleteTask(id: string): Promise<void> {
    await apiFetch<{ message: string }>(`/tasks/${id}`, {
        method: 'DELETE',
    });
}

// Toggle task status - PATCH /tasks/:id/toggle
export async function toggleTask(id: string): Promise<Task> {
    return apiFetch<Task>(`/tasks/${id}/toggle`, {
        method: 'PATCH',
    });
}
