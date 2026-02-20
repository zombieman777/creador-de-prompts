require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        // For some reason, the node SDK doesn't expose listModels directly on the main class in some versions, 
        // or it might be under a different manager. 
        // Actually, it's usually via the model manager if available, but let's try to just use a known working model 
        // or print the error from a specific call.

        // Let's try 'gemini-pro' again but with logging, or try to find a way to list.
        // The Node SDK documentation says:
        // const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        // But if that fails, we might be on a different region or something.

        console.log("Testing model access...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello");
        console.log("gemini-1.5-flash worked!");
        console.log(result.response.text());

    } catch (error) {
        console.error("Error:", error.message);
    }
}

listModels();
