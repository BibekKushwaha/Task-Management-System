import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })



export const createUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password required" });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
            },
        });

        if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
            return res.status(500).json({ message: "Server configuration error" });
        }

        // 🔐 Access Token (short-lived)
        const accessToken = jwt.sign(
            {
                userId: user.id,
                email: user.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        // 🔁 Refresh Token (long-lived)
        const refreshToken = jwt.sign(
            {
                userId: user.id,
            },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        // 💾 Store refresh token
        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        return res.status(201).json({
            message: "User created successfully",
            accessToken,
            refreshToken,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password required" });
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(404).json({ message: "Invalid credentials" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
            return res.status(500).json({ message: "Server configuration error" });
        }

        // 🔐 Access Token
        const accessToken = jwt.sign(
            {
                userId: user.id,
                email: user.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        // 🔁 Refresh Token
        const refreshToken = jwt.sign(
            {
                userId: user.id,
            },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: "7d" }
        );

        // 💾 Store refresh token
        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        return res.status(200).json({
            message: "User logged in successfully",
            accessToken,
            refreshToken,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const refreshToken = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({ message: "Refresh token required" });
        }

        // Find the refresh token in the RefreshToken table
        const storedToken = await prisma.refreshToken.findUnique({
            where: {
                token: refreshToken,
            },
            include: {
                user: true,
            },
        });

        if (!storedToken || !storedToken.user) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        // Check if token is expired
        if (storedToken.expiresAt < new Date()) {
            await prisma.refreshToken.delete({ where: { token: refreshToken } });
            return res.status(401).json({ message: "Refresh token expired" });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ message: "Server configuration error" });
        }

        // Generate new access token
        const accessToken = jwt.sign(
            {
                userId: storedToken.user.id,
                email: storedToken.user.email,
            },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

        return res.status(200).json({
            message: "Token refreshed successfully",
            accessToken,
        });
    } catch {
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const logoutUser = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({ message: "Refresh token required" });
        }

        // Delete refresh token from DB (invalidate session)
        const deletedToken = await prisma.refreshToken.delete({
            where: { token: refreshToken },
        });

        if (!deletedToken) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        return res.status(200).json({
            message: "User logged out successfully",
        });
    } catch (error) {
        return res.status(401).json({ message: "Invalid refresh token" });
    }
};
