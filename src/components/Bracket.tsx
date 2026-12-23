// The invitation bracket: every button that asks something of the person.
// Any other attribute goes to the button.
interface Props { children: string; hint?: string; className?: string; [attribute: string]: any }
export default function Bracket({ children, hint, className = '', ...rest }: Props) {
  return (
    <button type="button" className={`bracket ${className}`} aria-label={`Your part: ${children.toLowerCase()}.${hint ? ` ${hint}` : ''}`} {...rest}>
      <span>{children}</span>
    </button>
  );
}
