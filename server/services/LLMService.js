const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

class LLMService {
    constructor() {
        if (process.env.GEMINI_API_KEY) {
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            this.geminiModel = genAI.getGenerativeModel({
                model: "gemini-flash-latest"
            });
        }
    }

    async getHint(question, userQuery, schemaInfo) {
        const prompt = `
You are an expert SQL tutor.

Question: "${question}"
Schema: ${JSON.stringify(schemaInfo)}
Student Query: "${userQuery}"

Give a short hint (max 2 sentences).
Do NOT provide the full SQL query.
Only suggest missing clauses or logic.
`;

        try {
            if (!this.geminiModel) {
                return "AI hints are not configured. Please set GEMINI_API_KEY.";
            }

            const result = await this.geminiModel.generateContent(prompt);
            const response = await result.response;
            return response.text();

        } catch (error) {
            console.error("LLM ERROR FULL:", error);
            return "Hint service is temporarily unavailable. Please try again later.";
        }
    }
}

module.exports = new LLMService();
