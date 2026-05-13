import { Move } from 'chess.js';
import { useEffect, useRef } from 'react';

interface Props {
  history: Move[];
  evalLog: (number | null)[];  // evalLog[i] = settled eval (pawns, white POV) after move i
}

function formatEval(val: number | null): string {
  if (val === null) return '';
  if (val >= 49)  return '+M';
  if (val <= -49) return '-M';
  return (val >= 0 ? '+' : '') + val.toFixed(1);
}

export default function MoveHistory({ history, evalLog }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length]);

  const pairs: [Move, Move | undefined][] = [];
  for (let i = 0; i < history.length; i += 2) {
    pairs.push([history[i], history[i + 1]]);
  }

  return (
    <div
      style={{
        width: 220,
        height: 400,
        overflowY: 'auto',
        background: '#1e1e1e',
        borderRadius: 6,
        padding: '8px 10px',
        fontFamily: 'monospace',
        fontSize: 13,
        color: '#ddd',
        border: '1px solid #444',
      }}
    >
      {pairs.length === 0 && (
        <div style={{ color: '#666', textAlign: 'center', marginTop: 16 }}>No moves yet</div>
      )}
      {pairs.map(([white, black], i) => {
        const whiteEval = formatEval(evalLog[i * 2 + 1] ?? null);
        const blackEval = black ? formatEval(evalLog[i * 2 + 2] ?? null) : '';
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 4, padding: '2px 0' }}>
            <span style={{ color: '#555', minWidth: 22, fontSize: 11 }}>{i + 1}.</span>
            <span style={{ minWidth: 46 }}>{white.san}</span>
            <span style={{ minWidth: 36, fontSize: 10, color: evalColor(evalLog[i * 2 + 1] ?? null) }}>
              {whiteEval}
            </span>
            {black && (
              <>
                <span style={{ minWidth: 46, color: '#bbb' }}>{black.san}</span>
                <span style={{ minWidth: 36, fontSize: 10, color: evalColor(evalLog[i * 2 + 2] ?? null) }}>
                  {blackEval}
                </span>
              </>
            )}
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

function evalColor(val: number | null): string {
  if (val === null) return '#666';
  if (val > 1.5)  return '#66bb6a';
  if (val < -1.5) return '#ef5350';
  return '#aaa';
}
