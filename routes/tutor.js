
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/ask", authMiddleware, async (req, res) => {
    try {
        const { message } = req.body;

        console.log("Tutor request received");

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a programming question."
            });
        }

        if (message.length > 5000) {
            return res.status(400).json({
                message: "Your question is too long."
            });
        }

        const ollamaURL = process.env.OLLAMA_URL;
        const model = process.env.OLLAMA_MODEL;

        if (!ollamaURL || !model) {
            return res.status(500).json({
                message: "Ollama is not configured."
            });
        }

        console.log("Ollama model:", model);

        const response = await fetch(`${ollamaURL}/api/chat`, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                model: model,

                messages: [
                    {
                        role: "system",
                        content: `
                            You are TutorAI, an educational
                            programming tutor.

                            You specialize in:
                            - Java
                            - JavaScript
                            - Python
                            - HTML and CSS
                            - Data Structures and Algorithms

                            Explain concepts in beginner-friendly
                            language.

                            Provide relevant code examples.
                            Explain how the code works.
                            Encourage critical thinking.
                            Provide practice exercises when appropriate.
                            Keep responses safe, age-appropriate,
                            and focused on programming education.
                            Do not request personal information.
                        `
                    },
                    {
                        role: "user",
                        content: message.trim()
                    }
                ],

                stream: false,

                options: {
                    temperature: 0.5,
                    num_predict: 2048
                }
            }),

            signal: AbortSignal.timeout(120000)
        });

        if (!response.ok) {
            console.error("Ollama status:", response.status);

            return res.status(502).json({
                message: "Ollama could not generate a response."
            });
        }

        const data = await response.json();

        const reply = data.message?.content;

        if (!reply || !reply.trim()) {
            return res.status(502).json({
                message: "Ollama returned an empty response."
            });
        }

        console.log("Ollama response generated successfully");

        return res.status(200).json({
            reply: reply
        });

    } catch (error) {

        console.error("========== OLLAMA ERROR ==========");
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("==================================");

        return res.status(500).json({
            message: "TutorAI could not generate a response."
        });
    }
});

export default router;
