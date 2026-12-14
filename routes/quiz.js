
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/generate", authMiddleware, async (req, res) => {
    try {
        const { topic, difficulty } = req.body;

        const topics = [
            "Java",
            "JavaScript",
            "Python",
            "HTML & CSS",
            "Data Structures"
        ];

        const levels = [
            "Beginner",
            "Intermediate",
            "Advanced"
        ];

        if (!topics.includes(topic) ||
            !levels.includes(difficulty)) {
            return res.status(400).json({
                message: "Invalid topic or difficulty."
            });
        }

        const prompt = `
            Generate a programming quiz about ${topic}.
            Difficulty: ${difficulty}.

            Create exactly 5 multiple-choice questions.
            Each question must have 4 possible answers.
            Include the correct answer index (0-3)
            and a short explanation.

            Keep questions educational and age-appropriate.

            Return only valid JSON using this structure:

            {
                "questions": [
                    {
                        "question": "Question text",
                        "options": [
                            "Option A",
                            "Option B",
                            "Option C",
                            "Option D"
                        ],
                        "correctAnswer": 0,
                        "explanation": "Explanation"
                    }
                ]
            }
        `;

        const response = await fetch(
            `${process.env.OLLAMA_URL}/api/chat`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    model: process.env.OLLAMA_MODEL,

                    messages: [
                        {
                            role: "user",
                            content: prompt
                        }
                    ],

                    format: "json",
                    stream: false,

                    options: {
                        temperature: 0.3,
                        num_predict: 4096
                    }
                }),

                signal: AbortSignal.timeout(180000)
            }
        );

        if (!response.ok) {
            throw new Error(
                `Ollama error: ${response.status}`
            );
        }

        const data = await response.json();

        const quiz = JSON.parse(data.message.content);

        if (!Array.isArray(quiz.questions) ||
            quiz.questions.length !== 5 ||
            !quiz.questions.every(q =>
                typeof q.question === "string" &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                q.options.every(o => typeof o === "string") &&
                Number.isInteger(q.correctAnswer) &&
                q.correctAnswer >= 0 &&
                q.correctAnswer <= 3 &&
                typeof q.explanation === "string"
            )) {
            throw new Error("Invalid quiz format.");
        }

        console.log("Quiz generated successfully");

        return res.status(200).json(quiz);

    } catch (error) {
        console.error("Quiz generation error:", error.message);

        return res.status(500).json({
            message: "Unable to generate quiz."
        });
    }
});

export default router;
