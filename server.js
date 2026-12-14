import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/database.js";
import authRoutes from "./routes/auth.js";
import tutorRoutes from "./routes/tutor.js";
import quizRoutes from "./routes/quiz.js";

dotenv.config();
console.log("Ollama model loaded:", process.env.OLLAMA_MODEL);

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));

app.use("/api/auth", authRoutes);
app.use("/api/tutor", tutorRoutes);
app.use("/api/quiz", quizRoutes);

connectDB();

app.get("/", (req, res) => {
    res.sendFile(process.cwd() + "/public/index.html");
});

app.get("/api/test", (req, res) => {
    res.json({ message: "TutorAI server is working!" });
});

const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
    console.log(`TutorAI server running on port ${PORT}`);
});