import React, { useRef, useState } from 'react';
import Bracket from './Bracket';
import Card from './Card';

// The door. One headline, one button. The headline belongs to the host page: it is the
// element the host puts inside the mount with slot="headline", drawn here in its place,
// so it stands on its own when scripts are off. A host that gives none gets the same words.

interface Props {
  onFile: (file: File) => void;
  onThree: () => void;
  notice: string | null;
  fallback: boolean;
  bracketRef: React.RefObject<HTMLButtonElement | null>;
}

const FAN = [['🫠', false], ['😭', true], ['🙃', false], ['🌵', true]] as const;

export default function Intro({ onFile, onThree, notice, fallback, bracketRef }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [full, setFull] = useState(false);
  return (
      <section className="door">
        <div className="door-words">
          <slot name="headline"><h2 className="headline">What do your emojis say about you?</h2></slot>
          <p className="line">Share a screenshot of your most-used emoji. Let the Oracle read them.</p>
          <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ''; }} />
          <Bracket ref={bracketRef} hint="Choose a screenshot of your emoji keyboard." onClick={() => input.current?.click()}>Read my emoji</Bracket>
          {notice && <p className="small" role="alert">{notice}</p>}
          <p className="how">On your iPhone, open the emoji keyboard, screenshot Frequently Used and bring it here.<span className="drop-hint"> Or drop the screenshot&nbsp;here.</span></p>
          {fallback && <button type="button" className="textlink" onClick={onThree}>Not on an iPhone? Give the Oracle three.</button>}
          <p className="fine muted">
            The Oracle is a machine: Anthropic's Claude. Anthropic keeps what you send for up to 30 days, longer only if its
            safety checks flag it, and doesn't train on it. The studio doesn't store your screenshot.{' '}
            <button type="button" className="textlink inline" aria-expanded={full} aria-controls="privacy" onClick={() => setFull(!full)}>The full notice</button>
          </p>
          {/* The notice, word for word as approved for 0.3.0. The studio site copies the first
              paragraph for readers without scripts and its build compares the two; change both
              together. Facts and sources: docs/PRIVACY.md. */}
          <div className="full small muted" id="privacy" hidden={!full}>
            <p>
              The part of the screenshot you send is read by Anthropic's Claude. Anthropic does not train its models on it.
              It keeps it for up to 30 days, may look at it in that time for safety, and keeps it longer only if its checks
              flag it: <a className="inline" href="https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data" rel="noopener noreferrer">Anthropic's retention page</a>.
              The studio does not store the screenshot. If you ask for the reading by email, a copy of that email, with your
              address, stays in the studio's Gmail for up to a day, then is&nbsp;deleted.
            </p>
            <p>
              Your reading stays in this tab. If you ask, we email it to you, and a copy of that email, with your address and the card,
              stays in the studio's Gmail for up to a day, then is deleted. Your address is kept longer only if you check the box under
              the email field, and you can ask us to remove it any&nbsp;time.
            </p>
          </div>
        </div>
        <div className="fan" aria-hidden="true">{FAN.map(([e, up], i) => <Card key={e} emoji={e} up={up} className={`fan-${i}`} />)}</div>
      </section>
  );
}
