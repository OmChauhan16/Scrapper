RAG from Chrome Scrapes - Full Starter

Structure:
  - extension/  : Chrome MV3 extension
  - backend/    : Express + MongoDB + OpenAI embeddings + chat
  - frontend/   : Next.js minimal chat UI

Quickstart (local):
  1. Backend:
     cd backend
     npm install
     copy .env.example -> .env and set MONGODB_URI, OPENAI_API_KEY, API_KEY_FOR_EXTENSION
     npm run dev

  2. Frontend:
     cd frontend
     npm install
     set NEXT_PUBLIC_BACKEND_URL=http://localhost:5000 in .env.local (or use process env)
     npm run dev

  3. Extension:
     Open chrome://extensions, enable Developer Mode, Load unpacked -> select extension/ folder.
     Set Backend URL and API Key in the popup, then visit an article and click "Scrape This Page".

Notes:
  - Create a Vector Search Index in MongoDB Atlas on the 'docs' collection (embedding vector dimension must match model).
  - Respect site ToS and robots.txt when scraping.
