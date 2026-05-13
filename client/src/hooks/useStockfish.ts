import { useEffect, useRef, useState, useCallback } from 'react';

export type EvalResult =
  | { type: 'cp'; value: number }
  | { type: 'mate'; value: number }
  | null;

export function useStockfish() {
  const workerRef = useRef<Worker | null>(null);
  const [evaluation, setEvaluation] = useState<EvalResult>(null);
  const [settledEval, setSettledEval] = useState<EvalResult>(null);
  const [settledBestMove, setSettledBestMove] = useState<string | null>(null);
  const latestEvalRef = useRef<EvalResult>(null);
  const bestMoveResolverRef = useRef<((uci: string) => void) | null>(null);
  const isReadyRef = useRef(false);
  const pendingFenRef = useRef<string | null>(null);
  const skipNextBestmoveRef = useRef(false);
  // Stockfish reports scores from the side-to-move's perspective (positive = current
  // player is winning). We store whose turn it is so we can normalise to White's POV.
  const sideToMoveRef = useRef<'w' | 'b'>('w');

  useEffect(() => {
    const worker = new Worker('/stockfish/stockfish-18-lite-single.js');
    workerRef.current = worker;
    worker.postMessage('uci');

    worker.onmessage = (e: MessageEvent<string>) => {
      const line: string = typeof e.data === 'string' ? e.data : String(e.data);

      if (line === 'uciok') { worker.postMessage('isready'); return; }

      if (line === 'readyok') {
        isReadyRef.current = true;
        if (pendingFenRef.current) {
          sendEval(worker, pendingFenRef.current);
          pendingFenRef.current = null;
        }
        return;
      }

      if (line.startsWith('info') && line.includes('score')) {
        const cpMatch   = line.match(/score cp (-?\d+)/);
        const mateMatch = line.match(/score mate (-?\d+)/);
        // Flip sign for Black so the value is always from White's perspective.
        const sign = sideToMoveRef.current === 'b' ? -1 : 1;
        let result: EvalResult = null;
        if (mateMatch) {
          result = { type: 'mate', value: sign * parseInt(mateMatch[1], 10) };
        } else if (cpMatch) {
          result = { type: 'cp', value: sign * parseInt(cpMatch[1], 10) / 100 };
        }
        if (result) { latestEvalRef.current = result; setEvaluation(result); }
      }

      if (line.startsWith('bestmove')) {
        if (skipNextBestmoveRef.current) {
          skipNextBestmoveRef.current = false;
          return;
        }
        const uci = line.split(' ')[1];
        if (latestEvalRef.current) setSettledEval(latestEvalRef.current);
        if (uci && uci !== '(none)') {
          setSettledBestMove(uci);
          if (bestMoveResolverRef.current) {
            bestMoveResolverRef.current(uci);
            bestMoveResolverRef.current = null;
          }
        }
      }
    };

    return () => { worker.terminate(); workerRef.current = null; isReadyRef.current = false; };
  }, []);

  const sendEval = (worker: Worker, fen: string) => {
    // FEN format: "<pieces> <turn> ..." — extract the side to move before starting.
    sideToMoveRef.current = (fen.split(' ')[1] as 'w' | 'b') ?? 'w';
    skipNextBestmoveRef.current = true;
    worker.postMessage('stop');
    worker.postMessage(`position fen ${fen}`);
    worker.postMessage('go depth 18');
  };

  const setPosition = useCallback((fen: string) => {
    const worker = workerRef.current;
    if (!worker) return;
    if (!isReadyRef.current) { pendingFenRef.current = fen; return; }
    sendEval(worker, fen);
  }, []);

  const getBestMove = useCallback((fen: string): Promise<string> => {
    return new Promise((resolve) => {
      const worker = workerRef.current;
      if (!worker) return;
      bestMoveResolverRef.current = resolve;
      sideToMoveRef.current = (fen.split(' ')[1] as 'w' | 'b') ?? 'w';
      skipNextBestmoveRef.current = true;
      worker.postMessage('stop');
      worker.postMessage(`position fen ${fen}`);
      worker.postMessage('go movetime 1500');
    });
  }, []);

  return { evaluation, settledEval, settledBestMove, setPosition, getBestMove };
}
