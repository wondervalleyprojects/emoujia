import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { parseReading } from '../lib/grid';
import { shadowCard } from '../lib/shadowCard';
import { ORACLE } from '../lib/oracleLines';
import Card from './Card';
import Bracket from './Bracket';
import type { Reading as ReadingT } from '../services/oracle';

// The last card and the reading. The person turns the ruling sign; the essence becomes
// the headline and the ruling sign prints on the slip; then one part per tap. The
// machine's words are printed as they came: nothing here edits or trims them.

const PARTS: Record<string, { title: string; ask?: string; say?: (three: boolean) => string }> = {
  'THE RULING SIGN': { title: 'Your ruling sign' },
  'THE SHADOW': { title: 'The Shadow', ask: 'Show me', say: () => ORACLE.shadow },
  'THE READING': { title: 'The Reading', ask: 'Go on', say: (three) => (three ? ORACLE.readingThree : ORACLE.reading) },
  'YOUR FORECAST': { title: 'Your Forecast', ask: 'Tell me', say: () => ORACLE.forecast },
};

interface Props { result: ReadingT; essence: string; still: boolean; from: DOMRect | null; children: React.ReactNode }

export default function Reading({ result, essence, still, from, children }: Props) {
  const { kind, emojis, reading } = result;
  const three = kind === 'three';
  const parts = useMemo(() => {
    const p = parseReading(reading).filter((s) => s.header !== 'THE ESSENCE');
    return p.length ? p : [{ header: 'THE READING', content: reading }];
  }, [reading]);
  const second = useMemo(() => shadowCard(emojis, parts.find((p) => p.header === 'THE SHADOW')?.content || ''), [emojis, parts]);
  const [turned, setTurned] = useState(false);
  const [open, setOpen] = useState(0); // parts printed so far
  const pile = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const slip = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLDivElement>(null);

  // The card grows from its place on the table to full size, still face down.
  useLayoutEffect(() => {
    turn.current?.focus({ preventScroll: true });
    const el = pile.current?.firstElementChild as HTMLElement | null;
    if (!from || still || !el?.animate) return;
    const r = el.getBoundingClientRect();
    pile.current!.animate(
      [{ transformOrigin: '0 0', transform: `translate(${from.x - r.x}px, ${from.y - r.y}px) scale(${from.width / r.width})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' },
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const turnOver = () => { setTurned(true); setTimeout(() => setOpen(1), still ? 0 : 320); };

  // Focus moves to each new part, and the page follows only as far as it must.
  useEffect(() => {
    if (!open) return;
    if (open === 1) { title.current?.focus({ preventScroll: true }); return; }
    const part = slip.current?.querySelector<HTMLElement>('.part:last-of-type');
    part?.querySelector('h3')?.focus({ preventScroll: true });
    if (!part || !next.current) return;
    const below = next.current.getBoundingClientRect().bottom - innerHeight + 64;
    const above = part.getBoundingClientRect().top - 96;
    if (below > 0) scrollBy({ top: Math.min(below, above), behavior: still ? 'auto' : 'smooth' });
  }, [open, still]);

  const coming = parts[open];
  const words = coming && PARTS[coming.header];
  return (
    <article className="sit" aria-label={three ? 'Emoujia, a short reading' : 'Emoujia, a reading'}>
      <div className="pile" ref={pile}>
        <Card emoji={turned ? emojis[0] : undefined} up={turned} />
        {second && parts.slice(0, open).some((p) => p.header === 'THE SHADOW') && <Card emoji={second} up className="second" />}
        {turned && <p className="sr-only">Your ruling sign: {emojis[0]}</p>}
      </div>
      {!open ? (
        <div className="sit-body">
          <p className="oracle" id="emoujia-last">{ORACLE.last}</p>
          <Bracket ref={turn} onClick={turnOver} aria-describedby="emoujia-last" aria-disabled={turned || undefined}>Turn it over</Bracket>
        </div>
      ) : (
        <div className="sit-body">
          <h2 className="essence" ref={title} tabIndex={-1}>{essence || 'Your reading'}</h2>
          {three && <p className="small muted measure short-note">Three emoji tell the oracle less than a whole grid. This is the short reading, not the full&nbsp;one.</p>}
          <div className="slip" ref={slip}>
            {parts.slice(0, open).map((s) => (
              <section className={`part${s.header === 'YOUR FORECAST' ? ' forecast' : ''}`} key={s.header}>
                <h3 tabIndex={-1}>{PARTS[s.header]?.title || s.header}</h3>
                {s.content.split(/\n+/).map((p, k) => <p key={k}>{p}</p>)}
              </section>
            ))}
            <p className="stub">Read by a machine. Nobody checks the readings first.</p>
          </div>
          <div ref={next}>
            {/* One element throughout, so a screen reader hears each new line. */}
            <p className="oracle small-oracle" role="status">{coming ? words?.say?.(three) : ORACLE.end}</p>
            {coming ? <Bracket key={open} onClick={() => setOpen(open + 1)}>{words?.ask || 'Go on'}</Bracket> : children}
          </div>
        </div>
      )}
    </article>
  );
}
