require('dotenv').config();
const axios = require('axios');

const apiKey = process.env.GEMINI_API_KEY;
const models = [
    'gemini-1.5-flash',
    'gemini-1.5-flash-001',
    'gemini-1.5-flash-002',
    'gemini-1.5-flash-latest',
    'gemini-flash-latest',
    'gemini-1.5-pro',
    'gemini-1.5-pro-001',
    'gemini-1.5-pro-002',
    'gemini-1.5-pro-latest',
    'gemini-pro-latest',
    'gemini-pro',
    'gemini-1.0-pro',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash-exp',
    'gemini-2.0-flash-001'
];

async function testModel(modelName) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    try {
        await axios.post(url, {
            contents: [{ parts: [{ text: "Hello" }] }]
        });
        return { model: modelName, success: true };
    } catch (error) {
        let msg = error.message;
        if (error.response && error.response.data && error.response.data.error) {
            msg = `${error.response.status} - ${error.response.data.error.message}`;
        }
        return { model: modelName, success: false, error: msg };
    }
}

async function findWorkingModel() {
    console.log("Testing models...");
    for (const model of models) {
        process.stdout.write(`Testing ${model}... `);
        const result = await testModel(model);
        if (result.success) {
            console.log("SUCCESS!");
            console.log(`\nFOUND WORKING MODEL: ${model}`);
            // Verify by saving it to a file so the agent can read it
            const fs = require('fs');
            fs.writeFileSync('working_model.txt', model);
            process.exit(0);
        } else {
            console.log(`FAILED: ${result.error}`);
        }
    }
    console.log("\nNo working model found.");
}

findWorkingModel();
