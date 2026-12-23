import React, { memo } from 'react';

// One card. The face is the emoji on Studio Blue; the back is the Emoujia pattern: open
// circles, three joined in Signal. Face down unless `up`. Decorative: whoever draws the
// spread names it for screen readers.
const X = (x: number) => 12 + x * 18, Y = (y: number) => 13 + y * 18;
const DOTS = Array.from({ length: 35 }, (_, i) => [i % 5, Math.floor(i / 5)] as const);
const LIT = [[1, 2], [2, 3], [3, 2]] as const;

const Back = memo(() => (
  <svg viewBox="0 0 96 134" preserveAspectRatio="none" focusable="false">
    <g fill="none" stroke="#4A64B8" strokeWidth="1.4">{DOTS.map(([x, y]) => <circle key={`${x}${y}`} cx={X(x)} cy={Y(y)} r="5" />)}</g>
    <path d={`M${X(1)} ${Y(2)}L${X(2)} ${Y(3)} ${X(3)} ${Y(2)}`} fill="none" stroke="#FA3A6B" strokeWidth="2.2" />
    {LIT.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r="5" fill="#FA3A6B" />)}
  </svg>
));

export default function Card({ emoji, up = false, className = '', style }: { emoji?: string; up?: boolean; className?: string; style?: React.CSSProperties; key?: React.Key }) {
  return (
    <div className={`card${up ? ' up' : ''}${className ? ` ${className}` : ''}`} style={style} aria-hidden="true">
      <div className="card-face"><span className="emoji">{emoji}</span></div>
      <div className="card-back"><Back /></div>
    </div>
  );
}
