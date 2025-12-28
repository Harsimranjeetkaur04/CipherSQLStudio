const axios = require('axios');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY || process.env.LLM_API_KEY;

if (!apiKey) {
    console.error("No API Key found.");
    process.exit(1);
}

async function listModels() {
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        console.log(`Fetching models from: https://generativelanguage.googleapis.com/v1beta/models`);

        const response = await axios.get(url);
        const models = response.data.models;

        console.log("\nAvailable Models:");
        models.forEach(model => {
            if (model.supportedGenerationMethods.includes("generateContent")) {
                console.log(`- ${model.name}`);
            }
        });

    } catch (error) {
        console.error("Error fetching models:", error.response ? error.response.data : error.message);
    }
}

listModels();
