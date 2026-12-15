const SNOW_FLAKES = [
  { x: 4, delay: "0s", dur: "10.5s", size: 4 },
  { x: 10, delay: "-3s", dur: "13s", size: 5 },
  { x: 16, delay: "-7s", dur: "11.5s", size: 3 },
  { x: 22, delay: "-1.5s", dur: "14s", size: 4 },
  { x: 29, delay: "-5.5s", dur: "12s", size: 6 },
  { x: 35, delay: "-9s", dur: "15s", size: 3 },
  { x: 42, delay: "-2.5s", dur: "11s", size: 4 },
  { x: 49, delay: "-6.5s", dur: "13.5s", size: 5 },
  { x: 56, delay: "-10s", dur: "12s", size: 3 },
  { x: 63, delay: "-4s", dur: "14.5s", size: 5 },
  { x: 70, delay: "-8s", dur: "11s", size: 4 },
  { x: 77, delay: "-1s", dur: "13s", size: 3 },
  { x: 83, delay: "-6s", dur: "12.5s", size: 5 },
  { x: 89, delay: "-9.5s", dur: "14s", size: 4 },
  { x: 95, delay: "-2s", dur: "11.5s", size: 4 },
];

export function ChristmasBackdrop() {
  return (
    <svg
      className="christmas-backdrop"
      viewBox="0 0 1440 540"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      {/* Tonal layered pine silhouettes for rich depth */}
      <path
        d="M-30 540L72 340L130 410L205 270L310 470L365 405L445 540Z"
        fill="#15291e"
        fillOpacity="0.68"
      />
      <path
        d="M1120 540L1215 360L1275 430L1365 280L1480 540Z"
        fill="#15291e"
        fillOpacity="0.58"
      />
      {/* Top botanical corner silhouettes */}
      <path
        d="M0 0H260C215 48 150 64 96 50C54 88 22 140 0 210Z"
        fill="#162b1f"
        fillOpacity="0.55"
      />
      <path
        d="M1440 0H1180C1225 48 1290 64 1344 50C1386 88 1418 140 1440 210Z"
        fill="#162b1f"
        fillOpacity="0.55"
      />

      {/* Warm fairy-light cord along top edge */}
      <path
        d="M0 10Q180 42 360 14T720 18T1080 12T1440 20"
        stroke="#dfc28c"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      {[
        { x: 92, y: 23, cls: "xmas-twinkle xmas-twinkle-1" },
        { x: 245, y: 24, cls: "xmas-twinkle xmas-twinkle-2" },
        { x: 420, y: 12, cls: "xmas-twinkle xmas-twinkle-3" },
        { x: 615, y: 16, cls: "xmas-twinkle xmas-twinkle-1" },
        { x: 810, y: 16, cls: "xmas-twinkle xmas-twinkle-2" },
        { x: 990, y: 11, cls: "xmas-twinkle xmas-twinkle-3" },
        { x: 1175, y: 16, cls: "xmas-twinkle xmas-twinkle-1" },
        { x: 1345, y: 22, cls: "xmas-twinkle xmas-twinkle-2" },
      ].map((bulb) => (
        <g key={bulb.x} className={bulb.cls}>
          <circle cx={bulb.x} cy={bulb.y} r="9" fill="#f3d89c" fillOpacity="0.16" />
          <circle cx={bulb.x} cy={bulb.y} r="3.2" fill="#f5dfa9" fillOpacity="0.85" />
        </g>
      ))}

      {/* Subtle Nordic snowflakes & gold starbursts */}
      {[
        { x: 86, y: 112, s: 1.15, o: 0.2 },
        { x: 482, y: 96, s: 0.9, o: 0.16 },
        { x: 545, y: 392, s: 1.2, o: 0.18 },
        { x: 1365, y: 118, s: 1.1, o: 0.2 },
        { x: 42, y: 390, s: 0.85, o: 0.15 },
      ].map((flake) => (
        <g
          key={`${flake.x}-${flake.y}`}
          transform={`translate(${flake.x} ${flake.y}) scale(${flake.s})`}
          stroke="#dfc28c"
          strokeOpacity={flake.o}
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M0 -18V18M-15.6 -9L15.6 9M15.6 -9L-15.6 9" />
          <path d="M-4 -13L0 -9L4 -13M-4 13L0 9L4 13" />
          <path d="M-13 -4L-9 -7.5L-11 -11.5M13 4L9 7.5L11 11.5" />
        </g>
      ))}
    </svg>
  );
}

export function ChristmasSnowfall() {
  return (
    <div className="christmas-snowfall" aria-hidden="true">
      {SNOW_FLAKES.map((flake) => (
        <i
          key={flake.x}
          style={
            {
              left: `${flake.x}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              animationDelay: flake.delay,
              animationDuration: flake.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function ChristmasScene() {
  return (
    <svg
      className="christmas-scene"
      viewBox="0 0 248 112"
      width="248"
      height="112"
      fill="none"
      aria-hidden="true"
    >
      {/* Ground line */}
      <path
        d="M8 102H240"
        stroke="#fff9ee"
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Minimalist Christmas Tree */}
      <path
        d="M58 22L38 48H48L31 70H43L26 94H90L73 70H85L68 48H78L58 22Z"
        fill="#274837"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53 94V102M63 94V102"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Twinkling Star topper */}
      <path
        className="xmas-twinkle xmas-twinkle-1"
        d="M58 7L60.2 12.1L65.7 12.6L61.5 16.2L62.8 21.5L58 18.7L53.2 21.5L54.5 16.2L50.3 12.6L55.8 12.1L58 7Z"
        fill="#dfc28c"
      />
      {/* Ornaments with gentle fairy-light glow */}
      <circle
        className="xmas-twinkle xmas-twinkle-2"
        cx="53"
        cy="43"
        r="2.4"
        fill="#c03d38"
      />
      <circle
        className="xmas-twinkle xmas-twinkle-3"
        cx="64"
        cy="60"
        r="2.4"
        fill="#dfc28c"
      />
      <circle
        className="xmas-twinkle xmas-twinkle-1"
        cx="45"
        cy="80"
        r="2.6"
        fill="#c03d38"
      />
      <circle
        className="xmas-twinkle xmas-twinkle-2"
        cx="69"
        cy="83"
        r="2.4"
        fill="#fff9ee"
      />

      {/* Gift Boxes */}
      <rect
        x="88"
        y="84"
        width="18"
        height="18"
        rx="2"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.8"
      />
      <path
        d="M97 84V102M88 93H106"
        stroke="#dfc28c"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M97 84C94 79 90 81 93 84M97 84C100 79 104 81 101 84"
        stroke="#dfc28c"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      <rect
        x="109"
        y="89"
        width="14"
        height="13"
        rx="2"
        fill="#dfc28c"
        stroke="#fff9ee"
        strokeWidth="1.6"
      />
      <path
        d="M116 89V102M109 95.5H123"
        stroke="#b83b35"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Line-art Santa */}
      <path
        d="M142 102C142 80 152 72 168 72C184 72 194 80 194 102"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M145 90H191"
        stroke="#110d0b"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect
        x="163"
        y="86.5"
        width="10"
        height="7"
        rx="1.4"
        fill="#b83b35"
        stroke="#dfc28c"
        strokeWidth="1.7"
      />

      {/* Gentle waving arm + cookie */}
      <g className="xmas-wave">
        <path
          d="M145 80C137 79 132 73 133 66"
          stroke="#fff9ee"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle
          cx="131"
          cy="62"
          r="5"
          fill="#dfc28c"
          stroke="#fff9ee"
          strokeWidth="1.6"
        />
        <circle cx="129.6" cy="60.8" r="0.9" fill="#110d0b" />
        <circle cx="132.6" cy="62.4" r="0.9" fill="#110d0b" />
      </g>

      {/* Head & Beard */}
      <circle
        cx="168"
        cy="53"
        r="13"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.9"
      />
      <path
        d="M155 54C155 71 161 77 168 77C175 77 181 71 181 54"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="163.5" cy="50.5" r="1.4" fill="#110d0b" />
      <circle cx="172.5" cy="50.5" r="1.4" fill="#110d0b" />
      <circle cx="168" cy="54.5" r="2.1" fill="#b83b35" />
      <path
        d="M160 58C163 55.5 166 56.5 168 58C170 56.5 173 55.5 176 58"
        stroke="#110d0b"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Santa Hat */}
      <path
        d="M154 43C157 26 173 22 185 29C190 32 192 37 191 41L182 43H154Z"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="152"
        y="40"
        width="32"
        height="6"
        rx="3"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.5"
      />
      <circle
        cx="193"
        cy="41"
        r="3.5"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.5"
      />

      {/* Second right-side gift */}
      <rect
        x="202"
        y="86"
        width="17"
        height="16"
        rx="2"
        fill="#274837"
        stroke="#fff9ee"
        strokeWidth="1.7"
      />
      <path
        d="M210.5 86V102M202 94H219"
        stroke="#dfc28c"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Minimal twinkling sparkles */}
      <path
        className="xmas-twinkle xmas-twinkle-2"
        d="M22 28V34M19 31H25"
        stroke="#dfc28c"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        className="xmas-twinkle xmas-twinkle-3"
        d="M120 22V28M117 25H123"
        stroke="#dfc28c"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        className="xmas-twinkle xmas-twinkle-1"
        d="M216 44V52M212 48H220"
        stroke="#dfc28c"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        className="xmas-twinkle xmas-twinkle-2"
        d="M230 66V72M227 69H233"
        stroke="#fff9ee"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}
