import React, { useEffect, useState } from 'react';

const COLORS = ['#FF5D5D', '#FFC857', '#2EC4B6', '#7B61FF', '#FF8FA3'];
const SHAPES = ['50%', '4px', '2px']; // circle, square-ish, sliver

export default function Confetti({ active, pieceCount = 60, onDone }) {
  const [pieces, setPieces] = useState([]);

  useEffect(() => {
    if (!active) return;
    const arr = Array.from({ length: pieceCount }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.3,
      duration: 1.8 + Math.random() * 1.4,
      size: 6 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      radius: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      rotateStart: Math.random() * 360,
    }));
    setPieces(arr);
    const timer = setTimeout(() => {
      setPieces([]);
      onDone && onDone();
    }, 3400);
    return () => clearTimeout(timer);
  }, [active, pieceCount, onDone]);

  if (!pieces.length) return null;

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 9999 }}>
      {pieces.map(p => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.radius,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            transform: `rotate(${p.rotateStart}deg)`,
          }}
        />
      ))}
    </div>
  );
}
