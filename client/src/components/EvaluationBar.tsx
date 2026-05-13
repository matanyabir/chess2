import { EvalResult } from '../hooks/useStockfish';

interface Props {
  evaluation: EvalResult;
  orientation: 'white' | 'black';
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function formatLabel(evaluation: EvalResult): string {
  if (!evaluation) return '0.0';
  if (evaluation.type === 'mate') {
    return `M${Math.abs(evaluation.value)}`;
  }
  const v = evaluation.value;
  return (v >= 0 ? '+' : '') + v.toFixed(1);
}

export default function EvaluationBar({ evaluation, orientation }: Props) {
  let whitePercent = 50;

  if (evaluation) {
    if (evaluation.type === 'cp') {
      const clamped = clamp(evaluation.value, -10, 10);
      whitePercent = 50 + clamped * 4;
    } else {
      whitePercent = evaluation.value > 0 ? 95 : 5;
    }
  }

  const blackPercent = 100 - whitePercent;
  const label = formatLabel(evaluation);

  const isWhiteOnBottom = orientation === 'white';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <div
        style={{
          width: 28,
          height: 400,
          borderRadius: 4,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #555',
        }}
      >
        {isWhiteOnBottom ? (
          <>
            <div style={{ flex: blackPercent, background: '#1a1a1a' }} />
            <div style={{ flex: whitePercent, background: '#f0d9b5' }} />
          </>
        ) : (
          <>
            <div style={{ flex: whitePercent, background: '#f0d9b5' }} />
            <div style={{ flex: blackPercent, background: '#1a1a1a' }} />
          </>
        )}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#ccc', fontFamily: 'monospace' }}>
        {label}
      </div>
    </div>
  );
}
