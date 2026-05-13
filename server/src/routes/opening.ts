import { Router, Request, Response } from 'express';
import fetch from 'node-fetch';

const router = Router();

// ── Lichess opening explorer ──────────────────────────────────────────────────
// Returns moves with real game counts (white / draws / black) so the client can
// do properly-weighted random selection.
async function fetchLichess(fen: string, token: string) {
  const params = new URLSearchParams({
    fen,
    topGames: '0',
    recentGames: '0',
  });
  const res = await fetch(`https://explorer.lichess.ovh/lichess?${params}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  if (!res.ok) throw new Error(`Lichess returned ${res.status}`);
  return res.json() as Promise<{
    moves: { uci: string; san: string; white: number; draws: number; black: number }[];
  }>;
}

// ── ChessDB fallback ──────────────────────────────────────────────────────────
// ChessDB doesn't provide game counts, so we synthesise weights from its
// quality rank (2 = excellent, 1 = good, 0 = dubious).
interface ChessDbMove {
  uci: string;
  san: string;
  score: number;
  rank: number;
  note: string;
  winrate: string;
}

async function fetchChessDb(fen: string) {
  const params = new URLSearchParams({ action: 'queryall', board: fen, json: '1' });
  const res = await fetch(`https://www.chessdb.cn/cdb.php?${params}`, {
    headers: { Accept: 'application/json' },
  });
  const data = (await res.json()) as { status: string; moves?: ChessDbMove[] };
  if (data.status !== 'ok' || !data.moves) return { moves: [] };
  return {
    moves: data.moves.map((m) => {
      const w = m.rank === 2 ? 6 : m.rank === 1 ? 3 : 1;
      return { uci: m.uci, san: m.san, white: w, draws: 0, black: 0 };
    }),
  };
}

// ── Route ─────────────────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  const fen = req.query.fen as string | undefined;
  if (!fen) { res.status(400).json({ error: 'fen parameter required' }); return; }

  const token = process.env.LICHESS_TOKEN?.trim();

  try {
    if (token) {
      const data = await fetchLichess(fen, token);
      res.json(data);
    } else {
      const data = await fetchChessDb(fen);
      res.json(data);
    }
  } catch (err) {
    console.error('Opening API error:', err);
    res.status(502).json({ error: 'Failed to fetch opening data' });
  }
});

export default router;
