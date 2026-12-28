
export interface LogoProps {
  size?: number;
}

export function Logo({ size = 22 }: LogoProps) {
  return (
    <svg className="jc-logo" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6.5" />
      <path d="M14.5 6.5v7.25a3.25 3.25 0 0 1-6.5 0" />
    </svg>
  );
}
