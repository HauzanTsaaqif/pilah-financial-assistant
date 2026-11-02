// AUTO-GENERATED shapes (duolingo-character-style kit, Pilah palette). Flat color, no outlines.
// Replaces emoji so icons look the same on every device.

interface IconProps {
  className?: string;
}

function Icon({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

/** Waving hand (replaces the waving-hand emoji). The hand swings around the wrist; see .pilah-wave in globals.css. */
export function WaveIcon({ className }: IconProps) {
  return <Icon className={className}><g transform="translate(20 29)"><g className="pilah-wave"><g transform="translate(-20 -29)"><path d="M20 29L9.6 23" fill="none" stroke="#E8946F" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 29L12.3 11.6" fill="none" stroke="#F5B092" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 29L21.1 8" fill="none" stroke="#F5B092" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 29L28.5 13.7" fill="none" stroke="#F5B092" strokeWidth="6.6" strokeLinecap="round" strokeLinejoin="round"/></g></g></g><path d="M20 44L20 33" fill="none" stroke="#7D9B76" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/></Icon>;
}

/** Sprout (replaces the seedling emoji). */
export function SproutIcon({ className }: IconProps) {
  return <Icon className={className}><path d="M11 31H29A4 4 0 0 1 33 35V35A4 4 0 0 1 29 39H11A4 4 0 0 1 7 35V35A4 4 0 0 1 11 31Z" fill="#C48A6A"/><path d="M20 34L20 15" fill="none" stroke="#6A8564" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.72 20.01Q21 24 16.57 22.77L7.43 20.23Q3 19 4.62 14.69L7.38 7.31Q9 3 11.28 6.99Z" fill="#A8C4A2"/><path d="M22.06 17.56Q19 21 23.59 20.74L32.41 20.26Q37 20 36.46 15.43L35.54 7.57Q35 3 31.94 6.44Z" fill="#7D9B76"/></Icon>;
}
