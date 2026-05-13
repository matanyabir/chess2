import { useState, useCallback } from 'react';
import { Chess, Move } from 'chess.js';

export type Color = 'white' | 'black';

export interface GameState {
  game: Chess;
  fen: string;
  turn: Color;
  isGameOver: boolean;
  gameOverReason: string | null;
  history: Move[];
}

export function useGameState() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [history, setHistory] = useState<Move[]>([]);

  const sync = useCallback((g: Chess) => {
    setFen(g.fen());
    setHistory(g.history({ verbose: true }));
  }, []);

  const makeMove = useCallback(
    (from: string, to: string, promotion?: string): Move | null => {
      try {
        const move = game.move({ from, to, promotion: promotion ?? 'q' });
        if (move) sync(game);
        return move;
      } catch {
        return null;
      }
    },
    [game, sync]
  );

  const makeMoveUci = useCallback(
    (uci: string): Move | null => {
      const from = uci.slice(0, 2);
      const to = uci.slice(2, 4);
      const promotion = uci.length > 4 ? uci[4] : undefined;
      return makeMove(from, to, promotion);
    },
    [makeMove]
  );

  const reset = useCallback(() => {
    game.reset();
    sync(game);
  }, [game, sync]);

  const gameOverReason = game.isGameOver()
    ? game.isCheckmate()
      ? 'Checkmate'
      : game.isDraw()
      ? game.isStalemate()
        ? 'Stalemate'
        : game.isThreefoldRepetition()
        ? 'Threefold repetition'
        : 'Draw'
      : 'Game over'
    : null;

  return {
    game,
    fen,
    turn: (game.turn() === 'w' ? 'white' : 'black') as Color,
    isGameOver: game.isGameOver(),
    gameOverReason,
    history,
    makeMove,
    makeMoveUci,
    reset,
  };
}
