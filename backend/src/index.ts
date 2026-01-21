import express from "express";
import cors from "cors";
import 'dotenv/config';
import authRouter from "./routes/auth.route.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import taskRouter from "./routes/task.route.js";

const app = express();

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
    res.send("Task Management API");
});

app.use("/auth", authRouter);
app.use("/tasks", authMiddleware, taskRouter);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});