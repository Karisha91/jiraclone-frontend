
export interface AvatarProps {
  /** Username. Empty means nobody is assigned. */
  name?: string | null;
  /** Uploaded picture. Without one, the first two letters are shown. */
  src?: string | null;
  size?: 18 | 22 | 32 | 64;
}

export function Avatar({ name, src, size = 22 }: AvatarProps) {
  if (!name) return <span className={`jc-avatar jc-avatar--${size} jc-avatar--none`} role="img" aria-label="Unassigned" title="Unassigned" />;
  if (src) return <img className={`jc-avatar jc-avatar--${size}`} src={src} alt={name} title={name} />;
  // The same name always gets the same colour.
  let hash = 7;
  for (const letter of name) hash = (hash * 31 + letter.charCodeAt(0)) % 9973;
  return (
    <span className={`jc-avatar jc-avatar--${size} jc-avatar--tone${(hash % 4) + 1}`} role="img" aria-label={name} title={name}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
