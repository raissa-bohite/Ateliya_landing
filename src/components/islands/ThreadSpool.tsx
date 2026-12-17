function Spool({ transform }: { transform: string }) {
  return (
    <g transform={transform} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <ellipse cx="0" cy="32" rx="32" ry="10" fill="var(--reel)" />
      <path d="M-32 27v5a32 10 0 0 0 64 0v-5" fill="var(--reel)" />
      <ellipse cy="27" rx="32" ry="10" fill="var(--reel)" />
      <path d="M-26 -27V26C-26 36 26 36 26 26V-27" fill="var(--thread)" />
      <g fill="none" strokeWidth="1.1">
        {[-24, -19, -14, -9, -4, 1, 6, 11, 16, 21].map(y => (
          <path key={y} d={`M-26 ${y}c2 10 50 10 52 0`} />
        ))}
        <path d="M-26 10Q0 6 26 -14M-26 15Q0 9 26 -8M-26 -17Q-5 6 26 22" />
      </g>
      <path d="M-32 -32v5a32 10 0 0 0 64 0v-5" fill="var(--reel)" />
      <ellipse cy="-32" rx="32" ry="10" fill="var(--reel)" />
      <ellipse cy="-32" rx="9" ry="3.5" fill="currentColor" />
    </g>
  );
}

export default function ThreadSpool({ double }: { double: boolean }) {
  return (
    <svg className="spools" viewBox="0 0 210 160" fill="none" aria-hidden="true">
      <path d="M219 124C197 87 130 166 105 131C85 102 140 100 108 132C84 157 17 147 32 121C41 105 65 117 51 130C36 143 5 112 70 97L122 79"
        stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
      {double && <Spool transform="translate(150 61) rotate(18) scale(.87)" />}
      <Spool transform={double ? "translate(103 80) rotate(-12)" : "translate(124 72) rotate(-17) scale(1.12)"} />
      <g transform="translate(167 60) rotate(29)" stroke="currentColor">
        <path d="M-2 0C-2 -14 3 -14 3 0L0 69Z" fill="var(--reel)" strokeWidth="1.5" />
        <path d="M.5 -6V1" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <path d="M56 21Q58 36 72 38Q58 40 56 55Q54 40 40 38Q54 36 56 21M77 8Q78 17 86 18Q78 19 77 28Q76 19 68 18Q76 17 77 8" fill="var(--spark)" />
    </svg>
  );
}
