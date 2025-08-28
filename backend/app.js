import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { MongoClient } from 'mongodb';
import ingestRouter from './routes/ingest.js';
import chatRouter from './routes/chat.js';

const app = express();
app.use(cors({ origin: [/localhost:\\d+$/, /127.0.0.1:\\d+$/], credentials: false }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.MONGODB_DB || 'ragdb');

app.get('/', (_, res) => res.send('RAG server up'));
app.use('/ingest', await ingestRouter(db));
app.use('/chat', await chatRouter(db));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
