// backend/embed.js
import OpenAI from "openai";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// function to create embeddings for given text
export async function embedTexts(text) {
    try {
        const res = await client.embeddings.create({
            model: "text-embedding-3-small", // cheaper, good for RAG
            input: text,
        });

        return res.data[0].embedding;
    } catch (error) {
        console.error("Error generating embeddings:", error.message);
        throw error;
    }
}
