const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const chatWithAI = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                message: 'Please enter a question'
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash-lite',
            contents: `You are an Employee Onboarding Assistant.
            Help employees with onboarding, workplace procedures,
            company resources and training.

            Answer clearly and simply.

            Employee question: ${question}`
        });

        res.status(200).json({
            answer: response.text
        });

    } catch (error) {
        console.log(error.message);

        res.status(500).json({
            message: 'AI assistant failed to respond'
        });
    }
};

module.exports = { chatWithAI };