import { useState } from 'react';
import { Color } from '../hooks/useGameState';

interface Props {
  onStart: (color: Color) => void;
}

export default function GameSetup({ onStart }: Props) {
  const [selected, setSelected] = useState<Color>('white');

  const optionStyle = (c: Color): React.CSSProperties => ({
    padding: '14px 32px',
    borderRadius: 8,
    border: selected === c ? '2px solid #4e9a51' : '2px solid #444',
    cursor: 'pointer',
    background: selected === c ? '#2a3a2a' : '#2a2a2a',
    color: '#ddd',
    fontWeight: 600,
    fontSize: 16,
    transition: 'all 0.15s',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#121212',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1 style={{ color: '#f0d9b5', fontSize: 36, margin: 0 }}>Chess</h1>
      <p style={{ color: '#888', margin: 0 }}>Choose your color</p>
      <div style={{ display: 'flex', gap: 16 }}>
        <button style={optionStyle('white')} onClick={() => setSelected('white')}>
          <span style={{ fontSize: 24 }}>♔</span> White
        </button>
        <button style={optionStyle('black')} onClick={() => setSelected('black')}>
          <span style={{ fontSize: 24 }}>♚</span> Black
        </button>
      </div>
      <button
        style={{
          padding: '14px 48px',
          borderRadius: 8,
          border: 'none',
          background: '#4e9a51',
          color: '#fff',
          fontWeight: 700,
          fontSize: 18,
          cursor: 'pointer',
        }}
        onClick={() => onStart(selected)}
      >
        Start Game
      </button>
    </div>
  );
}
