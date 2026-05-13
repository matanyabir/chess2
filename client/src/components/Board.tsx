import { Chessboard } from 'react-chessboard';

interface Props {
  fen: string;
  orientation: 'white' | 'black';
  onMove: (from: string, to: string, promotion?: string) => boolean;
}

export default function Board({ fen, orientation, onMove }: Props) {
  function onDrop(sourceSquare: string, targetSquare: string, piece: string): boolean {
    const promotion =
      piece[1] === 'P' &&
      ((orientation === 'white' && targetSquare[1] === '8') ||
        (orientation === 'black' && targetSquare[1] === '1'))
        ? 'q'
        : undefined;
    return onMove(sourceSquare, targetSquare, promotion);
  }

  return (
    <div style={{ width: 480 }}>
      <Chessboard
        position={fen}
        boardOrientation={orientation}
        onPieceDrop={onDrop}
        customBoardStyle={{ borderRadius: 6, boxShadow: '0 4px 24px rgba(0,0,0,0.5)' }}
        customDarkSquareStyle={{ backgroundColor: '#769656' }}
        customLightSquareStyle={{ backgroundColor: '#eeeed2' }}
      />
    </div>
  );
}
