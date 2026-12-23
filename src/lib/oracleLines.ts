// Everything the Oracle says around a reading. All approved by Japhy, 22 Dec 2026.
// These are the studio's words, not the machine's: the reading itself never passes
// through here. The Oracle has no gender: never "she", "her", "he" or "him".

export const ORACLE = {
  begin: "Let me see what you've brought me.",
  beginThree: "Only three. I've worked with less.",
  minute: "Give me a minute. There's a lot here.",
  rush: "Don't rush me.",
  turn: "All right. Let's turn them over.",
  last: "Last one. This one's yours to turn.",
  shadow: "There's another one. You put it where you thought I wouldn't look.",
  reading: 'Now all of them together.',
  readingThree: 'Now the three of them together.',
  forecast: 'One more thing, and then you can go.',
  end: "That's the reading. Take your card.",
  three: 'Three, then. The ones you use most.',
} as const;

const PAIR = 'The skull and the heart, side by side. Of course they are.';
const ABOUT: Record<string, string> = {
  '👍': 'Only one thumbs up. Somebody at work earned that.',
  '🌵': 'And a cactus. All right.',
  '👀': 'The eyes. You saw something.',
  '🔥': "Fire. Good fire or bad fire? Don't tell me.",
  '🫠': "This one's melting. Give it a second.",
  '🙃': 'Upside down and smiling. Noted.',
  '💅': 'Nails done. Point made.',
  '🤷': 'A shrug. Honest, at least.',
  '✨': 'Sparkles. You put these on everything.',
  '☕': 'Coffee. That explains the pace.',
  '🎉': "A party. I wasn't invited.",
  '🤡': "A clown. There's always a clown.",
  '😈': 'Well. Hello.',
};
const GENERAL = ['You keep good company.', "I've seen this before. Not often."];

// The emoji without its selector, skin tone or gender, so 👍🏽 is 👍 and 🤷‍♀️ is 🤷.
// Other joined emoji are left whole: ❤️‍🔥 is not ❤️.
export const baseEmoji = (e: string) => e.replace(/\u200d[\u2640\u2642]/g, '').replace(/[\ufe0f\u{1F3FB}-\u{1F3FF}]/gu, '');

export interface Comment { after: number; line: string } // said once card `after` is up

// At most `most` comments, in the order the cards turn. Only for emoji really in the
// grid, never for the first, never the same line twice. `columns` is how the cards are
// laid out, so "side by side" is only said of two cards in the same row.
export function commentsFor(emojis: string[], columns: number, most = 3): Comment[] {
  const b = emojis.map(baseEmoji);
  const found: Comment[] = [];
  let pair = false;
  for (let i = 1; i < b.length; i++) {
    const a = b[i - 1], c = b[i];
    if (!pair && i > 1 && i % columns !== 0 && ((a === '💀' && c === '❤') || (a === '❤' && c === '💀'))) { found.push({ after: i, line: PAIR }); pair = true; }
    const line = ABOUT[c];
    if (line && c !== b[0] && !found.some((f) => f.line === line)) found.push({ after: i, line });
  }
  if (!found.length) return b.length > 1 ? [{ after: Math.max(1, Math.floor(b.length / 2)), line: GENERAL[b.length % GENERAL.length] }] : [];
  if (found.length <= most) return found;
  // More than fit: the pair always, then a spread from first to last.
  const keep = new Set<Comment>(found.filter((f) => f.line === PAIR));
  const rest = found.filter((f) => !keep.has(f));
  const room = most - keep.size;
  for (let k = 0; k < room; k++) keep.add(rest[room === 1 ? 0 : Math.round((k * (rest.length - 1)) / (room - 1))]);
  return found.filter((f) => keep.has(f));
}
