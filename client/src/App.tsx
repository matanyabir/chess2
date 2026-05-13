import { useState } from 'react';
import GameSetup from './components/GameSetup';
import ChessGame from './components/ChessGame';
import { Color } from './hooks/useGameState';

export default function App() {
  const [playerColor, setPlayerColor] = useState<Color | null>(null);

  if (!playerColor) {
    return <GameSetup onStart={(c) => setPlayerColor(c)} />;
  }

  return <ChessGame playerColor={playerColor} onNewGame={() => setPlayerColor(null)} />;
}
