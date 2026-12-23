import { splitEmoji } from './grid';
import { baseEmoji } from './oracleLines';

// Which card the Shadow lays over the ruling sign. The machine nearly always names
// several emoji there (three or more in all 44 saved readings), so "exactly one" never
// happened. The rule (22 Dec 2026): the emoji from the grid the Shadow names most
// often; on a tie, the one furthest down the grid, where the person was least likely to
// expect a look. Never the ruling sign, never an emoji the grid does not have. A flag or
// a symbol of faith is never singled out. None left: no card.
const FLAG = /[\u{1F1E6}-\u{1F1FF}\u{1F3F3}\u{1F3F4}\u{1F3C1}\u{1F6A9}\u{1F38C}]/u;
const FAITH = /[✝☦☪☸✡🔯🕎🕉☯🛐📿🕌🕍⛪🛕🕋🙏⛩🪯🧕]/u;

export function shadowCard(emojis: string[], shadow: string): string | null {
  const bases = emojis.map(baseEmoji);
  const counts = new Map<number, number>();
  for (const g of splitEmoji([shadow])) {
    const at = bases.indexOf(baseEmoji(g));
    if (at < 1 || bases[at] === bases[0] || FLAG.test(g) || FAITH.test(g)) continue;
    counts.set(at, (counts.get(at) || 0) + 1);
  }
  let best = -1;
  for (const [at, n] of counts) if (best < 0 || n > counts.get(best)! || (n === counts.get(best)! && at > best)) best = at;
  return best < 0 ? null : emojis[best];
}
