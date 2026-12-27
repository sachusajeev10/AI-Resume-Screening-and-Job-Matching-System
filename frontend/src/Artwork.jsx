export default function Artwork() {
  return (
    <svg aria-hidden="true" className="art" viewBox="0 0 440 170" fill="none">
      <defs>
        <linearGradient id="paper" x2="0.8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#f2f1ff" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#9986ff" />
          <stop offset="1" stopColor="#4d32d4" />
        </linearGradient>
        <filter id="shadow" x="-60%" width="220%" y="-60%" height="240%">
          <feDropShadow
            dx="1"
            dy="7"
            stdDeviation="6"
            floodColor="#3f23b5"
            floodOpacity=".2"
          />
        </filter>
        <path id="star" d="M0 -13Q2 -2 12 0Q2 2 0 13Q-2 2 -12 0Q-2 -2 0 -13" />
      </defs>
      <g stroke="#a79afb" strokeDasharray="4 5">
        <path d="M5 124Q64 135 98 78T181 57M289 106Q374 113 374 59T452 36" />
        <ellipse
          cx="229"
          cy="89"
          rx="156"
          ry="53"
          transform="rotate(-14 229 89)"
          opacity=".6"
        />
      </g>
      <g filter="url(#shadow)">
        <rect
          x="165"
          y="32"
          width="110"
          height="144"
          rx="11"
          transform="rotate(-19 220 104)"
          fill="#a99aff"
        />
        <g transform="rotate(-9 216 90)">
          <rect
            x="163"
            y="18"
            width="112"
            height="148"
            rx="11"
            fill="url(#paper)"
            stroke="white"
            strokeWidth="2"
          />
          <circle cx="193" cy="51" r="18" fill="#e0dcff" />
          <circle cx="193" cy="47" r="6" fill="#8874f6" />
          <path d="M182 60Q193 44 204 60Q193 70 182 60" fill="#8874f6" />
          <path
            strokeLinecap="round"
            strokeWidth="5"
            stroke="#8270ee"
            d="M220 46h36M179 84h31"
          />
          <path
            strokeLinecap="round"
            strokeWidth="5"
            stroke="#cdc8fc"
            d="M220 56h24M179 96h76M179 108h58M179 127h72M179 139h37"
          />
        </g>
      </g>
      <g transform="rotate(-8 270 96)" filter="url(#shadow)">
        <path
          stroke="#3622ac"
          strokeWidth="16"
          strokeLinecap="round"
          d="M297 123l35 35"
        />
        <path
          stroke="url(#glass)"
          strokeWidth="19"
          strokeLinecap="round"
          d="M310 136l23 23"
        />
        <circle
          cx="270"
          cy="96"
          r="39"
          fill="#edeaff"
          fillOpacity=".8"
          stroke="#4930c2"
          strokeWidth="9"
        />
        <circle cx="270" cy="94" r="39" stroke="url(#glass)" strokeWidth="8" />
        <path
          d="M247 83q5 -11 19 -14"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M254 96l10 10 21 -21"
          stroke="#6646ec"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <use href="#star" x="116" y="88" fill="#7853ff" />
      <use href="#star" x="326" y="36" fill="#8267fc" />
      <use
        href="#star"
        transform="translate(349 55) scale(.55)"
        fill="#ad99ff"
      />
      <circle cx="87" cy="51" r="4" fill="#b9a6ff" />
      <circle cx="371" cy="116" r="4" fill="#9176ff" />
    </svg>
  );
}
