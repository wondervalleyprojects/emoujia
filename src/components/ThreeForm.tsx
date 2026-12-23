import React, { useEffect, useRef, useState } from 'react';
import { readTyped } from '../lib/emoji';
import { ORACLE } from '../lib/oracleLines';
import Bracket from './Bracket';

// The fallback: three empty card slots, filled from the person's own keyboard. The studio
// never offers a set to choose from. Typing in one moves on to the next; three pasted at
// once fill all three.

interface Props { onRead: (emojis: string[]) => void; onBack: () => void; notice: string | null; headingRef: React.RefObject<HTMLHeadingElement | null> }

export default function ThreeForm({ onRead, onBack, notice, headingRef }: Props) {
  const [slots, setSlots] = useState(['', '', '']);
  const [other, setOther] = useState(false);
  const fields = useRef<(HTMLInputElement | null)[]>([]);
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, [headingRef]);

  const n = slots.filter(Boolean).length;
  const repeats = new Set(slots.filter(Boolean)).size !== n;
  const problem = other ? 'Only emoji, please.' : repeats ? 'Three different ones, please.' : null;
  const ready = n === 3 && !problem;

  const type = (i: number, text: string) => {
    const t = readTyped(text);
    setOther(t.other);
    let got = t.emojis;
    if (got.length > 1 && got.includes(slots[i])) { got = [...got]; got.splice(got.indexOf(slots[i]), 1); } // typed over what was there
    const next = [...slots];
    if (!got.length) { if (!t.other) next[i] = ''; setSlots(next); return; }
    got.slice(0, 3 - i).forEach((e, k) => { next[i + k] = e; });
    setSlots(next);
    const empty = next.findIndex((s) => !s);
    if (empty >= 0) fields.current[empty]?.focus(); else go.current?.focus();
  };

  return (
    <form className="three-form" noValidate onSubmit={(e) => { e.preventDefault(); if (ready) onRead(slots); }}>
      <h2 className="oracle" ref={headingRef} tabIndex={-1}>{ORACLE.three}</h2>
      <div className="slots" role="group" aria-label="Your three emoji" aria-describedby="emoujia-three-hint">
        {['First', 'Second', 'Third'].map((name, i) => (
          <input key={name} ref={(el) => { fields.current[i] = el; }} className={`slot emoji${slots[i] ? ' filled' : ''}`} type="text" value={slots[i]}
            aria-label={`${name} emoji, from your own keyboard`} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            onChange={(e) => type(i, e.target.value)} />
        ))}
      </div>
      <p className="small" aria-live="polite">{problem || (n === 3 ? 'Three. Ready.' : `${n} of 3`)}</p>
      <Bracket ref={go} type="submit" aria-disabled={!ready || undefined}>Read my three</Bracket>
      {notice && <p className="small" role="alert">{notice}</p>}
      <p id="emoujia-three-hint" className="small muted measure">
        The three you use most, in that order, from your own emoji keyboard. On a computer: the Windows key and period,
        or Control, Command and Space on a&nbsp;Mac.
      </p>
      <p className="small muted measure">
        Only the three emoji are sent. They are read by Anthropic's Claude, on the same terms as
        a&nbsp;screenshot.
      </p>
      <button type="button" className="textlink" onClick={onBack}>Back</button>
    </form>
  );
}
