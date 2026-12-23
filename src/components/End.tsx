import { useState } from 'react';
import Bracket from './Bracket';
import EmailForm from './EmailForm';
import RecordLine from './RecordLine';
import { shareOrSave } from '../lib/share';
import type { Cards } from '../lib/shareCard';

interface Props {
  cards: Cards | null | undefined;  // undefined while drawing; null if this browser could not
  alt: string; model: string; three: boolean;
  onSend: (email: string, optIn: boolean) => Promise<{ subscribed?: boolean }>;
  onAgain: () => void; onScreenshot: () => void;
  buildHref?: string; buildLabel?: string;
}

export default function End({ cards, alt, model, three, onSend, onAgain, onScreenshot, buildHref, buildLabel }: Props) {
  const [size, setSize] = useState<'post' | 'story'>('post');
  const [mailing, setMailing] = useState(false);
  const [said, setSaid] = useState('');
  const share = async () => {
    if (!cards) return;
    const how = await shareOrSave(cards[size], `emoujia-card${size === 'story' ? '-story' : ''}.jpg`);
    setSaid(how === 'saved' ? 'Your card is in your downloads.' : '');
  };
  return (
    <div className="end">
      {cards ? <img className={`share-card ${size}`} src={cards[size]} alt={alt} />
        : <p className="small muted" role="status">{cards === null ? 'Your card could not be drawn in this browser.' : 'Drawing your card.'}</p>}
      {cards && (
        <div className="sizes" role="group" aria-label="Card size">
          <button type="button" className="textlink" aria-pressed={size === 'post'} onClick={() => setSize('post')}>Post</button>
          <button type="button" className="textlink" aria-pressed={size === 'story'} onClick={() => setSize('story')}>Story</button>
        </div>
      )}
      <div className="actions">
        {cards !== null && <Bracket onClick={share} aria-disabled={!cards || undefined}>Share my card</Bracket>}
        {!mailing && <Bracket onClick={() => setMailing(true)}>Email me my reading</Bracket>}
      </div>
      <p className="small muted said" role="status">{said}</p>
      {mailing && <EmailForm onSend={onSend} />}
      {three && (
        <div className="stack-tight">
          <p className="small measure">Three emoji are a glimpse. Come back with a screenshot of your emoji keyboard for the whole&nbsp;reading.</p>
          <button type="button" className="textlink" onClick={onScreenshot}>Bring a screenshot</button>
        </div>
      )}
      <div className="actions">
        <button type="button" className="textlink" onClick={onAgain}>Read someone else</button>
        {buildHref && <a className="textlink" href={buildHref}>{buildLabel || 'Build with the Lab'}</a>}
      </div>
      <RecordLine />
      <p className="casing">CASING · MODEL {(model || 'UNNAMED').toUpperCase()} · EDITS 0<br />The words on the slip are the machine's own. No person reviewed&nbsp;them.</p>
    </div>
  );
}
