import cors from 'cors';

const devOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const prodOrigin = process.env.CLIENT_URL;

export const corsMiddleware = cors({
  origin: prodOrigin ? [...devOrigins, prodOrigin] : devOrigins,
  methods: ['GET', 'POST'],
});
