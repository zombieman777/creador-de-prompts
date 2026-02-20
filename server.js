require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serve frontend files

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// System Instruction for the Persona
const SYSTEM_INSTRUCTION = `
You are a world-class Prompt Engineer Instructor. Your goal is to teach users how to write professional, high-quality image generation prompts (like for Midjourney, Stable Diffusion, or DALL-E 3).

The user may write in **English** or **Spanish**. You must respond in the **same language** as the user's prompt.

When the user submits a prompt:
1. ANALYZE it for clarity, descriptive detail, artistic style, lighting, camera angles, and composition.
2. RATE it on a scale of 1-10.
3. PROVIDE CONSTRUCTIVE FEEDBACK: specific advice on what is missing or what could be improved.
4. GENERATE AN IMPROVED VERSION: rewrite the prompt to be professional and highly detailed (in English, as most AI models prefer English prompts, but explain the changes in the user's language).

Format your response in Markdown. Use bolding for key terms.
Structure your response as:
**Score/Puntuación:** [Score]/10
**Critique/Crítica:** [Your feedback in user's language]
**Improved Prompt/Prompt Mejorado:**
\`\`\`
[The improved prompt in English]
\`\`\`
`;

// Predefined Exercises
const exercises = [
    {
        id: 1,
        title: "Básico: Retrato / Basics: Portrait",
        description: "Escribe un prompt para un retrato de una persona. Enfócate en su apariencia, expresión e iluminación. / Write a prompt for a portrait. Focus on appearance, expression, and lighting.",
        difficulty: "Principiante"
    },
    {
        id: 2,
        title: "Entorno: Ciudad Cyberpunk / Environment: Cyberpunk City",
        description: "Describe una calle futurista de noche. Enfócate en luces de neón, atmósfera y perspectiva. / Describe a futuristic city street at night. Focus on neon lights, atmosphere, and perspective.",
        difficulty: "Intermedio"
    },
    {
        id: 3,
        title: "Estilo: Emoción Abstracta / Style: Abstract Emotion",
        description: "Crea una imagen de 'Melancolía' usando formas abstractas y colores. Especifica el estilo (ej. óleo, render 3D). / Create an image representing 'Melancholy' using abstract shapes and colors.",
        difficulty: "Avanzado"
    }
];

app.get('/api/exercises', (req, res) => {
    res.json(exercises);
});

const axios = require('axios');

app.post('/api/evaluate-prompt', async (req, res) => {
    try {
        const { prompt, exerciseId } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ error: "API Key not configured on server." });
        }

        const exercise = exercises.find(e => e.id === exerciseId);
        const exerciseContext = exercise ? `Context: The user is doing an exercise titled "${exercise.title}". Description: "${exercise.description}".` : "";

        const fullPrompt = `${SYSTEM_INSTRUCTION}\n\n${exerciseContext}\n\nUser Prompt: "${prompt}"`;

        // Using direct REST API to avoid SDK issues
        const apiKey = process.env.GEMINI_API_KEY;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;

        const response = await axios.post(url, {
            contents: [{
                parts: [{ text: fullPrompt }]
            }]
        });

        const text = response.data.candidates[0].content.parts[0].text;
        res.json({ result: text });

    } catch (error) {
        console.error("Error calling Gemini API:", error.message);
        if (error.response) {
            console.error("Error details:", JSON.stringify(error.response.data, null, 2));
            // Return the specific error message from Google if available
            return res.status(500).json({
                error: error.response.data.error?.message || "Failed to evaluate prompt."
            });
        }
        res.status(500).json({ error: "Failed to evaluate prompt. Check server logs." });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
