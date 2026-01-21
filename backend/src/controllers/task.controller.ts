import type { Request, Response } from "express";
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, TaskStatus } from '../generated/prisma/client.js';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })


export const createTask = async (req: Request, res: Response) => {
    try {


        // 🔐 Authentication guarantee
        if (!req.user || !req.user.userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Handle case where body might be undefined
        if (!req.body) {
            return res.status(400).json({
                message: "Request body is missing. Ensure Content-Type is application/json"
            });
        }

        const { title, description, status } = req.body;

        // 🧪 Basic validation
        if (!title || typeof title !== "string") {
            return res.status(400).json({ message: "Title is required" });
        }

        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: status ?? "PENDING",
                userId: req.user.userId,
            },
        });

        return res.status(201).json(task);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getAllTasks = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const {
            page = "1",
            limit = "10",
            status,
            search,
        } = req.query;

        const pageNumber = Number(page);
        const pageSize = Number(limit);

        // ✅ Normalize status
        const taskStatus =
            status === "PENDING" || status === "COMPLETED"
                ? (status as TaskStatus)
                : undefined;

        const tasks = await prisma.task.findMany({
            where: {
                userId: req.user.userId,
                ...(taskStatus && { status: taskStatus }),
                ...(search && typeof search === "string" && {
                    title: {
                        contains: search,
                        mode: "insensitive",
                    },
                }),
            },
            orderBy: {
                createdAt: "desc",
            },
            skip: (pageNumber - 1) * pageSize,
            take: pageSize,
        });

        return res.status(200).json(tasks);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

// GET /tasks/:id - Get a single task by ID
export const getTaskById = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { id } = req.params;

        if (!id || typeof id !== "string") {
            return res.status(400).json({ message: "Invalid task id" });
        }

        const task = await prisma.task.findUnique({
            where: { id },
        });

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (task.userId !== req.user.userId) {
            return res.status(403).json({ message: "Forbidden: You don't own this task" });
        }

        return res.status(200).json(task);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const updateTask = async (req: Request, res: Response) => {
    try {


        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { id } = req.params;

        // Handle case where body might be undefined
        if (!req.body) {
            return res.status(400).json({
                message: "Request body is missing. Ensure Content-Type is application/json"
            });
        }

        const { title, description, status } = req.body;

        if (!id || typeof id !== "string") {
            return res.status(400).json({ message: "Invalid task id" });
        }
        const existingTask = await prisma.task.findUnique({
            where: { id },
        });

        if (!existingTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (existingTask.userId !== req.user.userId) {
            return res.status(403).json({ message: "Forbidden: You don't own this task" });
        }

        // ✅ Normalize & validate status
        const taskStatus =
            status === "PENDING" || status === "COMPLETED"
                ? (status as TaskStatus)
                : undefined;

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                ...(typeof title === "string" && { title }),
                ...(description !== undefined && { description }),
                ...(taskStatus && { status: taskStatus }),
            },
        });

        return res.status(200).json(updatedTask);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const deleteTask = async (req: Request, res: Response) => {
    try {
        // 🔐 Authentication guarantee
        if (!req.user || typeof req.user === 'string' || !req.user.userId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { id } = req.params;

        if (!id || typeof id !== "string") {
            return res.status(400).json({ message: "Invalid task id" });
        }

        // Check if task exists and belongs to user
        const existingTask = await prisma.task.findUnique({
            where: { id },
        });

        if (!existingTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (existingTask.userId !== req.user.userId) {
            return res.status(403).json({ message: "Forbidden: You don't own this task" });
        }

        await prisma.task.delete({
            where: { id },
        });

        return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const toggleTask = async (req: Request, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const { id } = req.params;

        if (!id || typeof id !== "string") {
            return res.status(400).json({ message: "Invalid task id" });
        }

        const existingTask = await prisma.task.findUnique({
            where: { id },
        });

        if (!existingTask) {
            return res.status(404).json({ message: "Task not found" });
        }

        if (existingTask.userId !== req.user.userId) {
            return res.status(403).json({ message: "Forbidden: You don't own this task" });
        }

        // ✅ Toggle status safely
        const newStatus =
            existingTask.status === TaskStatus.PENDING
                ? TaskStatus.COMPLETED
                : TaskStatus.PENDING;

        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                status: newStatus,
            },
        });

        return res.status(200).json(updatedTask);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};