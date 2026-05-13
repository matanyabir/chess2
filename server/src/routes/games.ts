import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';

interface GameSession {
  id: string;
  color: 'white' | 'black';
  moves: string[];
  createdAt: string;
}

const store = new Map<string, GameSession>();

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { color } = req.body as { color?: 'white' | 'black' };
  if (color !== 'white' && color !== 'black') {
    res.status(400).json({ error: 'color must be white or black' });
    return;
  }
  const session: GameSession = {
    id: randomUUID(),
    color,
    moves: [],
    createdAt: new Date().toISOString(),
  };
  store.set(session.id, session);
  res.status(201).json(session);
});

router.get('/:id', (req: Request<{ id: string }>, res: Response) => {
  const session = store.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Game not found' });
    return;
  }
  res.json(session);
});

router.patch('/:id/moves', (req: Request<{ id: string }>, res: Response) => {
  const session = store.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'Game not found' });
    return;
  }
  const { move } = req.body as { move?: string };
  if (!move) {
    res.status(400).json({ error: 'move is required' });
    return;
  }
  session.moves.push(move);
  res.json(session);
});

export default router;
