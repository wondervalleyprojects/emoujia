import React, { useEffect, useRef, useState } from 'react';
import Card from './Card';
import { play, wait, columnsOf, type Act } from '../lib/acts';
import { ORACLE, commentsFor } from '../lib/oracleLines';
import type { Kind } from '../services/oracle';

// The wait and the turn. The cards are dealt face down the moment the request goes out;
// each step plays once, in order; when the reading arrives the current step finishes and
// the cards turn, all but the first. Nothing loops.

interface Step { say?: string; log?: string; act: Act }
const STEPS: Record<Kind, Step[]> = {
  grid: [
    { say: ORACLE.begin, log: 'Reading the grid', act: 'deal' },
    { log: 'Consulting the spirits', act: 'spirits' },
    { say: ORACLE.minute, act: 'ripple' },
    { log: 'Mapping the emotional frequency', act: 'frequency' },
    { log: 'Folded hands emoji', act: 'hands' },
    { log: 'Reticulating splines', act: 'splines' },
    { log: 'Texting the spirits', act: 'texting' },
    { say: ORACLE.rush, act: 'peek' },
  ],
  three: [
    { say: ORACLE.beginThree, log: 'Reading the grid', act: 'deal' },
    { log: 'Texting the spirits', act: 'texting' },
    { log: 'Reticulating splines', act: 'splines' },
  ],
};
const LATE = ['Deciphering the unspoken', 'Tracing the digital patterns', 'Sifting through the symbols'];
const DECK = 24;

interface Props {
  kind: Kind;
  emojis: string[] | null;           // null until the reading arrives
  still: boolean;                    // reduced motion
  onLast: (from: DOMRect | null) => void;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}

export default function Table({ kind, emojis, still, onLast, headingRef }: Props) {
  const [count, setCount] = useState(kind === 'three' ? 3 : DECK);
  const [said, setSaid] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const [turning, setTurning] = useState(false);
  const [up, setUp] = useState(0); // cards 1 to `up` are face up
  const spread = useRef<HTMLDivElement>(null);
  const arrived = useRef<string[] | null>(emojis);
  const bell = useRef<() => void>(() => {});
  const done = useRef(onLast);
  done.current = onLast;
  useEffect(() => { arrived.current = emojis; if (emojis) bell.current(); }, [emojis]);

  const leave = () => done.current(spread.current?.querySelector('.card')?.getBoundingClientRect() ?? null);

  useEffect(() => {
    let live = true;
    const reading = new Promise<void>((r) => { bell.current = r; if (arrived.current) r(); });
    setLog([]);
    (async () => {
      for (const s of STEPS[kind]) {
        if (!live) return;
        if (arrived.current && s.act !== 'deal') break;
        if (s.say) setSaid(s.say);
        if (s.log) setLog((l) => [...l, s.log!]);
        if (still) await Promise.race([wait(3000), reading]);
        else await play(s.act, spread.current!);
      }
      for (const line of LATE) {
        if (arrived.current || !live) break;
        await Promise.race([wait(4000), reading]);
        if (!arrived.current && live) setLog((l) => [...l, line]);
      }
      await reading;
      if (!live) return;

      const list = arrived.current!;
      setCount(list.length);
      setSaid(ORACLE.turn);
      setTurning(true);
      await wait(still ? 1600 : 1100);
      if (!live || !spread.current) return;
      const comments = commentsFor(list, columnsOf(spread.current), kind === 'three' ? 1 : 3);
      if (still) setUp(list.length - 1);
      let i = 1;
      for (const { after, line } of [...comments, { after: list.length - 1, line: '' }]) {
        for (; i <= after && i < list.length; i++) {
          if (!live) return;
          if (!still) { setUp(i); await wait(kind === 'three' ? 600 : 150); }
        }
        if (!live) return;
        if (line) { setSaid(line); await wait(2400); }
      }
      await wait(600);
      if (live) leave();
    })();
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const three = kind === 'three';
  const name = turning && emojis
    ? `Your ${count} emoji. The first is still face down. The rest: ${emojis.slice(1).join(' ')}`
    : `${count} cards, face down`;
  return (
    <section className={`table${three ? ' three' : ''}`}>
      <div className="table-side">
        <h2 className="sr-only" ref={headingRef} tabIndex={-1}>The machine is reading</h2>
        <p className="oracle" role="status">{said}</p>
        <ul className={`log${turning ? ' off' : ''}`} aria-live="polite">{log.map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
      <div className="spread" ref={spread} role="img" aria-label={name}>
        {Array.from({ length: count }, (_, i) => (
          <Card key={i} emoji={emojis && turning ? emojis[i] : undefined} up={i > 0 && i <= up}
            style={{ '--i': i < DECK ? i : i - DECK, '--x': `${(3 - (i % 8)) * 60}px` } as React.CSSProperties} />
        ))}
      </div>
      <div className="table-foot">{turning && <button type="button" className="textlink" onClick={leave}>Skip to the last card</button>}</div>
    </section>
  );
}
