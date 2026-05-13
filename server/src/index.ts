import 'dotenv/config';
import express from 'express';
import { corsMiddleware } from './middleware/cors';
import openingRouter from './routes/opening';
import gamesRouter from './routes/games';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(corsMiddleware);
app.use(express.json());

app.use('/api/opening', openingRouter);
app.use('/api/games', gamesRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
