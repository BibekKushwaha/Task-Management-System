import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface UserPayload {
    userId: string;
    email: string;
}

export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(400).json({ message: "Token is invalid" })
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: "Server configuration error" });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        ) as UserPayload;

        // Runtime validation
        if (
            typeof decoded !== "object" ||
            !decoded.userId ||
            !decoded.email
        ) {
            return res.status(401).json({ message: "Invalid token payload" });
        }

        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};
