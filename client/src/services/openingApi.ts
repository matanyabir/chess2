interface OpeningMove {
  uci: string;
  san: string;
  white: number;
  draws: number;
  black: number;
  opening?: { eco: string; name: string };
}

interface OpeningResponse {
  moves: OpeningMove[];
}

export interface BookMoveResult {
  uci: string;
  moveGames: number;
  totalGames: number;
  openingName?: string;
}

function weightedRandom(moves: OpeningMove[]): BookMoveResult | null {
  const weights = moves.map((m) => m.white + m.draws + m.black);
  const total = weights.reduce((a, b) => a + b, 0);
  if (total === 0) return null;

  let r = Math.random() * total;
  for (let i = 0; i < moves.length; i++) {
    r -= weights[i];
    if (r <= 0) return { uci: moves[i].uci, moveGames: weights[i], totalGames: total, openingName: moves[i].opening?.name };
  }
  const last = moves[moves.length - 1];
  return { uci: last.uci, moveGames: weights[weights.length - 1], totalGames: total, openingName: last.opening?.name };
}

export async function getRandomHistoricalMove(fen: string): Promise<BookMoveResult | null> {
  try {
    const params = new URLSearchParams({ fen });
    const base = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';
    const res = await fetch(`${base}/api/opening?${params}`);
    if (!res.ok) return null;
    const data: OpeningResponse = await res.json();
    if (!data.moves || data.moves.length === 0) return null;
    return weightedRandom(data.moves);
  } catch {
    return null;
  }
}
