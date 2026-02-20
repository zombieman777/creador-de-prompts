require('dotenv').config();
const https = require('https');

const apiKey = process.env.GEMINI_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

const fs = require('fs');

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        const models = JSON.parse(data).models;
        if (models) {
            models.forEach(m => console.log(m.name));
        } else {
            console.log("No models found or error in response", data);
        }
    });
}).on('error', (err) => {
    console.error("Error: " + err.message);
});
