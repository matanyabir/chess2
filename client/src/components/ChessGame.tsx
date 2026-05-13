import { useEffect, useRef, useState } from 'react';
import { Color, useGameState } from '../hooks/useGameState';
import { useStockfish } from '../hooks/useStockfish';
import Board from './Board';
import EvaluationBar from './EvaluationBar';
import MoveHistory from './MoveHistory';
import Controls from './Controls';

interface Props {
  playerColor: Color;
  onNewGame: () => void;
}

export default function ChessGame({ playerColor, onNewGame }: Props) {
  const { fen, turn, isGameOver, gameOverReason, history, makeMove, makeMoveUci, reset } =
    useGameState();
  const { evaluation, settledEval, setPosition, getBestMove } = useStockfish();

  // evalLog[i] = settled eval (pawns, white's POV) for the position after i moves
  const [evalLog, setEvalLog] = useState<(number | null)[]>([]);
  const analysisIdxRef = useRef(0);

  useEffect(() => {
    analysisIdxRef.current = history.length;
    setPosition(fen);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, setPosition]);

  useEffect(() => {
    if (!settledEval) return;
    const val = settledEval.type === 'mate'
      ? settledEval.value > 0 ? 50 : -50
      : settledEval.value;
    setEvalLog(prev => {
      const next = [...prev];
      next[analysisIdxRef.current] = val;
      return next;
    });
  }, [settledEval]);

  function handleMove(from: string, to: string, promotion?: string): boolean {
    return makeMove(from, to, promotion) !== null;
  }

  function handleRandomMove(uci: string) {
    makeMoveUci(uci);
  }

  function handleNewGame() {
    reset();
    setEvalLog([]);
    onNewGame();
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#121212',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, sans-serif',
        gap: 16,
        padding: 24,
      }}
    >
      {isGameOver && (
        <div
          style={{
            background: '#2a2a2a',
            border: '1px solid #555',
            borderRadius: 8,
            padding: '12px 24px',
            color: '#f0d9b5',
            fontWeight: 600,
            fontSize: 18,
          }}
        >
          {gameOverReason}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <EvaluationBar evaluation={evaluation} orientation={playerColor} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ color: '#888', fontSize: 13, textAlign: 'center' }}>
            {isGameOver ? gameOverReason : `${turn === 'white' ? '⬜' : '⬛'} ${turn}'s turn`}
          </div>
          <Board fen={fen} orientation={playerColor} onMove={handleMove} />
          <Controls
            fen={fen}
            isGameOver={isGameOver}
            onRandomMove={handleRandomMove}
            onNewGame={handleNewGame}
            getBestMove={getBestMove}
          />
        </div>

        <MoveHistory history={history} evalLog={evalLog} />
      </div>
    </div>
  );
}
