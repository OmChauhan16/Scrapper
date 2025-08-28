// backend/utils.js
import * as cheerio from "cheerio";
import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
/**
 * Scrape raw text content from a given webpage
 */
export async function scrapeWebsite(url) {
    try {
        const res = await fetch(url);
        const html = await res.text();
        const $ = cheerio.load(html);

        // grab only visible text (ignoring scripts, styles, etc.)
        $("script, style, noscript").remove();
        const text = $("body").text();

        return text.replace(/\s+/g, " ").trim();
    } catch (err) {
        console.error("Error scraping website:", err.message);
        throw err;
    }
}

/**
 * Split text into smaller chunks (for embeddings)
 */
export function chunkText(text, chunkSize = 500, overlap = 50) {
    const words = text.split(" ");
    let chunks = [];
    let i = 0;

    while (i < words.length) {
        const chunk = words.slice(i, i + chunkSize).join(" ");
        chunks.push(chunk);
        i += chunkSize - overlap;
    }

    return chunks;
}



export async function embedTextsInBatches(chunks, batchSize = 10) {
    const embeddings = [];
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const res = await client.embeddings.create({
            model: "text-embedding-3-small",
            input: batch,
        });
        res.data.forEach(d => embeddings.push(d.embedding));
    }
    return embeddings;
}
