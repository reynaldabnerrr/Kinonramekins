export function ChristmasScene() {
  return (
    <svg
      className="christmas-scene"
      viewBox="0 0 220 104"
      width="220"
      height="104"
      fill="none"
      aria-hidden="true"
    >
      {/* Ground line */}
      <path
        d="M8 96H212"
        stroke="#fff9ee"
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Minimalist Christmas Tree */}
      <path
        d="M56 20L36 46H46L29 68H41L24 88H88L71 68H83L66 46H76L56 20Z"
        fill="#274837"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M51 88V96M61 88V96"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* Star topper */}
      <path
        d="M56 7L58.2 12.1L63.7 12.6L59.5 16.2L60.8 21.5L56 18.7L51.2 21.5L52.5 16.2L48.3 12.6L53.8 12.1L56 7Z"
        fill="#dfc28c"
      />
      {/* Minimal ornaments */}
      <circle cx="51" cy="41" r="2.2" fill="#b83b35" />
      <circle cx="62" cy="58" r="2.2" fill="#dfc28c" />
      <circle cx="44" cy="76" r="2.4" fill="#b83b35" />
      <circle cx="67" cy="79" r="2.2" fill="#fff9ee" />

      {/* Minimalist Gift */}
      <rect
        x="89"
        y="78"
        width="18"
        height="18"
        rx="2"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.8"
      />
      <path
        d="M98 78V96M89 87H107"
        stroke="#dfc28c"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M98 78C95 73 91 75 94 78M98 78C101 73 105 75 102 78"
        stroke="#dfc28c"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Line-art Santa */}
      {/* Body */}
      <path
        d="M136 96C136 74 146 66 162 66C178 66 188 74 188 96"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Belt */}
      <path
        d="M139 84H185"
        stroke="#110d0b"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <rect
        x="157"
        y="80.5"
        width="10"
        height="7"
        rx="1.4"
        fill="#b83b35"
        stroke="#dfc28c"
        strokeWidth="1.7"
      />
      {/* Waving hand + cookie */}
      <path
        d="M139 74C131 73 126 67 127 60"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle
        cx="125"
        cy="56"
        r="5"
        fill="#dfc28c"
        stroke="#fff9ee"
        strokeWidth="1.6"
      />
      <circle cx="123.6" cy="54.8" r="0.9" fill="#110d0b" />
      <circle cx="126.6" cy="56.4" r="0.9" fill="#110d0b" />

      {/* Head & Beard */}
      <circle
        cx="162"
        cy="47"
        r="13"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.9"
      />
      <path
        d="M149 48C149 65 155 71 162 71C169 71 175 65 175 48"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Eyes, nose, mustache */}
      <circle cx="157.5" cy="44.5" r="1.4" fill="#110d0b" />
      <circle cx="166.5" cy="44.5" r="1.4" fill="#110d0b" />
      <circle cx="162" cy="48.5" r="2.1" fill="#b83b35" />
      <path
        d="M154 52C157 49.5 160 50.5 162 52C164 50.5 167 49.5 170 52"
        stroke="#110d0b"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Santa Hat */}
      <path
        d="M148 37C151 20 167 16 179 23C184 26 186 31 185 35L176 37H148Z"
        fill="#b83b35"
        stroke="#fff9ee"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect
        x="146"
        y="34"
        width="32"
        height="6"
        rx="3"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.5"
      />
      <circle
        cx="187"
        cy="35"
        r="3.5"
        fill="#fff9ee"
        stroke="#fff9ee"
        strokeWidth="1.5"
      />

      {/* Minimal 4-point sparkles */}
      <path
        d="M22 24V30M19 27H25M116 20V26M113 23H119M199 44V50M196 47H202"
        stroke="#dfc28c"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
