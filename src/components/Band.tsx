import pattern from '../../public/Pattern_Emoujia-A-Gesture-lab-pattern.svg?raw';

// The Emoujia band: the Brand Kit's own file, unchanged. Shown as a data: image, which
// the studio site's policy allows.
export const BAND = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pattern)}`;
export default function Band() { return <img className="band" src={BAND} alt="" />; }
