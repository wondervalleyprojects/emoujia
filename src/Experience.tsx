import { useEffect, useMemo, useRef, useState } from 'react';
import Intro from './components/Intro';
import Crop from './components/Crop';
import ThreeForm from './components/ThreeForm';
import Table from './components/Table';
import Reading from './components/Reading';
import End from './components/End';
import Band from './components/Band';
import { readGrid, readThree, sendReading, RestingError, TooManyError, CrowdedError, RefusedError, type Reading as ReadingT } from './services/oracle';
import { parseReading } from './lib/grid';
import { shareCards, fontsFrom, type Cards } from './lib/shareCard';
import { readAsDataUrl, loadImage } from './lib/image';

// The whole experience, with no header, footer, masthead, light switch or page
// title of its own: the host page supplies those. Mounted by src/embed.tsx.

// idle is the door; three, the three-emoji screen; reading, the wait and the turn;
// complete, the last card and the reading.
type View = 'idle' | 'three' | 'crop' | 'reading' | 'complete' | 'resting' | 'busy' | 'crowded' | 'error';

export interface ExperienceProps {
  api: string;               // where the API lives, from the mount's data-api
  host: HTMLElement;         // the mount: drop target, and where the fonts are read
  buildHref?: string;        // "Build with the Lab", if the host gives it
  buildLabel?: string;
  fallback: boolean;         // the three-emoji reading, while it waits for approval
}

export default function Experience({ api, host, buildHref, buildLabel, fallback }: ExperienceProps) {
  const [view, setView] = useState<View>('idle');
  const [result, setResult] = useState<ReadingT | null>(null);
  const [cards, setCards] = useState<Cards | null | undefined>(undefined);
  const [from, setFrom] = useState<DOMRect | null>(null); // where the first card lay on the table
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [notice, setNotice] = useState<string | null>(null);
  const [threeNotice, setThreeNotice] = useState<string | null>(null);
  const [shot, setShot] = useState<{ img: HTMLImageElement; src: string } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const bracket = useRef<HTMLButtonElement>(null);
  const shown = useRef<View>('idle');
  const lastKind = useRef<'grid' | 'three'>('grid');

  const essence = useMemo(() => parseReading(result?.reading || '').find((s) => s.header === 'THE ESSENCE')?.content.replace(/\s*\n+\s*/g, ' ') || '', [result]);

  // Move focus to each new view's heading, so keyboard and screen reader land
  // on what changed. Never on first load.
  useEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    // Bring the start of the new view into sight, only if it is not there already.
    const top = host.getBoundingClientRect().top;
    if (top < 88 || top > innerHeight * 0.35) host.scrollIntoView({ block: 'start' });
    if (view === 'complete') return; // the last card takes the focus itself
    (view === 'idle' ? bracket.current : heading.current)?.focus({ preventScroll: true });
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  const fail = (err: unknown) => {
    if (err instanceof RestingError) return setView('resting');
    if (err instanceof TooManyError) return setView('busy');
    if (err instanceof CrowdedError) return setView('crowded');
    if (err instanceof RefusedError) {
      if (lastKind.current === 'three') { setView('three'); setThreeNotice(err.message); } else { setView('idle'); setNotice(err.message); }
      return;
    }
    console.error(err);
    setView('error');
  };

  const handleFile = async (file: File) => {
    setNotice(null);
    if (!file.type.startsWith('image/')) { setNotice('That is not an image. Bring a screenshot of your emoji keyboard.'); return; }
    if (file.size > 12 * 1024 * 1024) { setNotice('That image is too large. A plain screenshot will do.'); return; }
    try {
      const src = await readAsDataUrl(file);
      setShot({ img: await loadImage(src), src });
      setView('crop');
    } catch (err: any) { setNotice(err?.message || 'That file could not be read.'); }
  };

  const readImage = async (jpeg: string) => {
    lastKind.current = 'grid';
    setShot(null); setResult(null); setView('reading');
    try {
      const r = await readGrid(api, jpeg);
      if (!r.emojis.length) {
        setView('idle');
        setNotice("The oracle couldn't find a grid in that image. Screenshot the Frequently Used section of your emoji keyboard.");
        return;
      }
      setResult(r); // the table finishes its step, turns the cards, then moves on
    } catch (err) { fail(err); }
  };

  const handleThree = async (emojis: string[]) => {
    lastKind.current = 'three';
    setThreeNotice(null); setResult(null); setView('reading');
    try { setResult(await readThree(api, emojis)); }
    catch (err) { fail(err); }
  };

  useEffect(() => {
    if (!result) return;
    let live = true;
    setCards(undefined);
    shareCards(result.emojis, essence || 'My emoji, read.', fontsFrom(host)).then((c) => { if (live) setCards(c); });
    return () => { live = false; };
  }, [result, essence, host]);

  // Drop a screenshot onto the mount (not the host's whole page).
  useEffect(() => {
    const root = host.shadowRoot?.querySelector('.emoujia') as HTMLElement | null;
    const over = (e: DragEvent) => { e.preventDefault(); if (view === 'idle') root?.classList.add('dropping'); };
    const leave = (e: DragEvent) => { if (!host.contains(e.relatedTarget as Node)) root?.classList.remove('dropping'); };
    const drop = (e: DragEvent) => { e.preventDefault(); root?.classList.remove('dropping'); const f = e.dataTransfer?.files?.[0]; if (f && view === 'idle') handleFile(f); };
    host.addEventListener('dragover', over); host.addEventListener('dragleave', leave); host.addEventListener('drop', drop);
    return () => { host.removeEventListener('dragover', over); host.removeEventListener('dragleave', leave); host.removeEventListener('drop', drop); };
  });

  const reset = () => {
    setResult(null); setCards(undefined); setShot(null); setNotice(null); setThreeNotice(null); setView('idle');
  };

  const sendEmail = async (email: string, optIn: boolean) => {
    if (!result) return { subscribed: false };
    try { return await sendReading(api, result, email, optIn, cards?.post ?? null); }
    catch (err: any) {
      if (err instanceof TooManyError) throw new Error('That is a lot of emails in a few minutes. Wait a little and try again.');
      throw new Error(err?.message || 'The email did not go out. Try again in a minute.');
    }
  };

  return (
    <>
      {view === 'idle' && <Intro onFile={handleFile} onThree={() => { setThreeNotice(null); setView('three'); }} notice={notice} fallback={fallback} bracketRef={bracket} />}
      {view === 'three' && <ThreeForm onRead={handleThree} onBack={reset} notice={threeNotice} headingRef={heading} />}
      {view === 'crop' && shot && <Crop img={shot.img} src={shot.src} onRead={readImage} onCancel={reset} headingRef={heading} />}
      {view === 'reading' && (
        <Table kind={lastKind.current} emojis={result?.emojis ?? null} still={still} headingRef={heading} onLast={(rect) => { setFrom(rect); setView('complete'); }} />
      )}
      {view === 'complete' && result && (
        <Reading result={result} essence={essence} still={still} from={from}>
          <End cards={cards} alt={`Your share card: ruling sign ${result.emojis[0]}, essence: ${essence}`} model={result.model} three={result.kind === 'three'}
            onSend={sendEmail} onAgain={reset} onScreenshot={reset} buildHref={buildHref} buildLabel={buildLabel} />
        </Reading>
      )}
      {view === 'resting' && (
        <section className="stage">
          <h2 className="say" ref={heading} tabIndex={-1}>The oracle is resting</h2>
          <div className="stack-tight">
            <p className="measure">The oracle has read all it can for&nbsp;now.</p>
            <p className="small measure">
              {/* PROPOSED, 21 Nov 2026 */}
              Emoujia runs on a small budget, and it is spent for now. It will be back when the studio tops it&nbsp;up.
              The studio stored nothing you&nbsp;sent.
            </p>
            <button type="button" className="textlink" onClick={() => reset()}>Back to the start</button>
          </div>
        </section>
      )}
      {view === 'crowded' && (
        <section className="stage">
          <h2 className="say" ref={heading} tabIndex={-1}>One at a time</h2>
          <div className="stack-tight">
            {/* PROPOSED, 21 Nov 2026: the model's company is taking too many requests this minute. */}
            <p className="small measure">The oracle has a queue this minute. Wait a minute, then try again. The studio stored nothing you&nbsp;sent.</p>
            <button type="button" className="textlink" onClick={() => reset()}>Back to the start</button>
          </div>
        </section>
      )}
      {view === 'busy' && (
        <section className="stage">
          <h2 className="say" ref={heading} tabIndex={-1}>One at a time</h2>
          <div className="stack-tight">
            {/* PROPOSED */}
            <p className="small measure">That is a lot of readings in a minute. Wait a minute, then try&nbsp;again.</p>
            <button type="button" className="textlink" onClick={() => reset()}>Back to the start</button>
          </div>
        </section>
      )}
      {view === 'error' && (
        <section className="stage">
          <h2 className="say" ref={heading} tabIndex={-1}>The oracle is silent</h2>
          <div className="stack-tight">
            <p className="small measure">Something went wrong between here and the machine. Try again in a minute. The studio stored nothing you&nbsp;sent.</p>
            <button type="button" className="textlink" onClick={() => reset()}>Try again</button>
          </div>
        </section>
      )}
      <Band />
    </>
  );
}
