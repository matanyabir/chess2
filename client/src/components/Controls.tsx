import { useState } from 'react';
import { getRandomHistoricalMove } from '../services/openingApi';

interface Props {
  fen: string;
  isGameOver: boolean;
  onRandomMove: (uci: string) => void;
  onNewGame: () => void;
  getBestMove: (fen: string) => Promise<string>;
}

interface BookStats {
  moveGames: number;
  totalGames: number;
  openingName?: string;
}

export default function Controls({ fen, isGameOver, onRandomMove, onNewGame, getBestMove }: Props) {
  const [loading, setLoading] = useState(false);
  const [bookStats, setBookStats] = useState<BookStats | null>(null);

  async function handleRandom() {
    if (isGameOver || loading) return;
    setLoading(true);
    try {
      const book = await getRandomHistoricalMove(fen);
      if (book) {
        onRandomMove(book.uci);
        setBookStats({ moveGames: book.moveGames, totalGames: book.totalGames, openingName: book.openingName });
      } else {
        const engineUci = await getBestMove(fen);
        if (engineUci) {
          onRandomMove(engineUci);
          setBookStats(null);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const btnBase: React.CSSProperties = {
    padding: '10px 22px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'opacity 0.15s',
  };

  const isNewPosition = bookStats !== null && bookStats.totalGames <= 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, marginTop: 12 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          style={{ ...btnBase, background: '#4e9a51', color: '#fff', opacity: loading || isGameOver ? 0.5 : 1 }}
          onClick={handleRandom}
          disabled={loading || isGameOver}
        >
          {loading ? 'Thinking…' : '🎲 Random'}
        </button>
        <button
          style={{ ...btnBase, background: '#3a3a3a', color: '#ddd', border: '1px solid #555' }}
          onClick={() => { setBookStats(null); onNewGame(); }}
        >
          New Game
        </button>
      </div>
      <div style={{ fontSize: 12, paddingLeft: 2, minHeight: '2.6em', lineHeight: '1.6' }}>
        <div style={{ color: '#aaa', opacity: bookStats ? 1 : 0 }}>
          {isNewPosition
            ? 'New position — out of book'
            : bookStats
              ? `${bookStats.moveGames.toLocaleString()} / ${bookStats.totalGames.toLocaleString()} (${Math.round(bookStats.moveGames / bookStats.totalGames * 100)}%)`
              : ' '}
        </div>
        <div style={{ fontStyle: 'italic', opacity: bookStats?.openingName && !isNewPosition ? 1 : 0 }}>
          {bookStats?.openingName && !isNewPosition
            ? <a
                href={`https://lichess.org/opening/${bookStats.openingName.replace(/ /g, '_')}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#6fa3d8', textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
              >
                {bookStats.openingName}
              </a>
            : ' '}
        </div>
      </div>
    </div>
  );
}
