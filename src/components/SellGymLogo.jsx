export default function SellGymLogo({ size = 'md', showTagline = false }) {
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-14 h-14',
  }

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl',
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Custom SVG combining concentric target rings, dumbbell weights & upward growth arrow */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0 drop-shadow-[0_0_12px_rgba(132,204,22,0.28)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sellgym-lime" x1="8" y1="56" x2="58" y2="6" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#65A30D" />
            <stop offset="55%" stopColor="#84CC16" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
        </defs>

        {/* Outer concentric target ring */}
        <path
          d="M 16 44 A 21 21 0 1 1 48 44"
          stroke="url(#sellgym-lime)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Middle concentric target ring */}
        <path
          d="M 21 39 A 14.5 14.5 0 1 1 43 39"
          stroke="url(#sellgym-lime)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Inner target arc */}
        <path
          d="M 26 35 A 8.5 8.5 0 1 1 38.5 34"
          stroke="url(#sellgym-lime)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />

        {/* Left dumbbell plates (angled athletic stance) */}
        <g transform="rotate(-32 14 45)">
          <rect x="6" y="39" width="4.5" height="12" rx="2" fill="url(#sellgym-lime)" />
          <rect x="11.5" y="35.5" width="5.5" height="19" rx="2.4" fill="url(#sellgym-lime)" />
        </g>

        {/* Right dumbbell plates (angled athletic stance) */}
        <g transform="rotate(32 50 45)">
          <rect x="53.5" y="39" width="4.5" height="12" rx="2" fill="url(#sellgym-lime)" />
          <rect x="47" y="35.5" width="5.5" height="19" rx="2.4" fill="url(#sellgym-lime)" />
        </g>

        {/* Subtle dumbbell bar arc connecting weight plates */}
        <path
          d="M 17 48 Q 32 56 47 48"
          stroke="#4D7C0F"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Upward zigzag growth arrow cutting diagonally up-right */}
        <path
          d="M 16 43 L 28 31 L 34 36 L 52 15"
          stroke="#0F172A"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 16 43 L 28 31 L 34 36 L 52 15"
          stroke="url(#sellgym-lime)"
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Arrowhead */}
        <path
          d="M 41 14.5 L 54.5 12.5 L 52.5 26 Z"
          fill="#A3E635"
          stroke="#0F172A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className={`${textSizes[size]} font-extrabold tracking-tight`}>
          <span className="text-[#F8FAFC]">Sell</span>
          <span className="text-[#84CC16]">Gym</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#94A3B8] mt-1">
            Master Sales &amp; Marketing. Daily Reps.
          </span>
        )}
      </div>
    </div>
  )
}
