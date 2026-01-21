export type TaskStatus = 'PENDING' | 'COMPLETED';

export interface Task {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    createdAt: string;
    updatedAt: string;
    userId: string;
}

export interface CreateTaskInput {
    title: string;
    description?: string;
}

export interface UpdateTaskInput {
    title?: string;
    description?: string;
    status?: TaskStatus;
}

export interface GetTasksParams {
    page?: number;
    limit?: number;
    status?: TaskStatus | '';
    search?: string;
}
