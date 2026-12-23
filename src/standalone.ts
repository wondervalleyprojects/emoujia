// emoujia.com: mounts the experience, the same code the studio site embeds.
// The page is plain HTML in index.html, always in Lab night.
import './standalone.css';
import './embed';

localStorage.removeItem('emoujia-light'); // the light switch's saved choice, gone with the switch

// The footer's Privacy link points at the notice, which lives in the mount.
function toNotice(e?: Event) {
  const root = document.querySelector<HTMLElement>('[data-emoujia]')?.shadowRoot;
  const el = root?.getElementById('privacy');
  if (!el) return;
  e?.preventDefault();
  if (el.hidden) root!.querySelector<HTMLButtonElement>('[aria-controls="privacy"]')?.click(); // it opens on a tap
  requestAnimationFrame(() => el.scrollIntoView({ block: 'center' }));
}
document.querySelector('a[href="#privacy"]')?.addEventListener('click', toNotice);
if (location.hash === '#privacy') requestAnimationFrame(() => toNotice());
