import { cn } from "@/lib/utils";

interface RankBadgeProps {
  rank: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * LAPD-inspired shield badges for each rank tier.
 * Rookie = basic shield, Patrol Officer = shield with star,
 * Detective = magnifying glass shield, Sergeant = chevron shield,
 * Captain = eagle shield.
 */
export function RankBadge({ rank, size = "md", className }: RankBadgeProps) {
  const dims = size === "sm" ? 24 : size === "md" ? 40 : 64;

  return (
    <div className={cn("shrink-0", className)}>
      <svg
        width={dims}
        height={dims}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {rank === "Rookie" && <RookieBadge />}
        {rank === "Patrol Officer" && <PatrolOfficerBadge />}
        {rank === "Detective" && <DetectiveBadge />}
        {rank === "Sergeant" && <SergeantBadge />}
        {rank === "Captain" && <CaptainBadge />}
      </svg>
    </div>
  );
}

/** Basic shield outline — starter rank */
function RookieBadge() {
  return (
    <>
      <defs>
        <linearGradient id="rookie-grad" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#94a3b8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      {/* Shield shape */}
      <path
        d="M32 4L8 14V32C8 46 18 56 32 60C46 56 56 46 56 32V14L32 4Z"
        fill="url(#rookie-grad)"
        fillOpacity="0.15"
        stroke="#94a3b8"
        strokeWidth="2"
      />
      {/* Inner shield */}
      <path
        d="M32 10L14 18V32C14 43 22 51 32 54C42 51 50 43 50 32V18L32 10Z"
        fill="url(#rookie-grad)"
        fillOpacity="0.1"
        stroke="#94a3b8"
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      {/* R letter */}
      <text
        x="32"
        y="38"
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="18"
        fontWeight="bold"
        fontFamily="system-ui, sans-serif"
      >
        R
      </text>
    </>
  );
}

/** Shield with star — law enforcement patrol */
function PatrolOfficerBadge() {
  return (
    <>
      <defs>
        <linearGradient id="patrol-grad" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#60a5fa" />
          <stop offset="1" stopColor="#2563eb" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path
        d="M32 4L8 14V32C8 46 18 56 32 60C46 56 56 46 56 32V14L32 4Z"
        fill="url(#patrol-grad)"
        fillOpacity="0.2"
        stroke="#3b82f6"
        strokeWidth="2"
      />
      {/* 5-point star */}
      <polygon
        points="32,14 35.5,25 47,25 37.5,32 41,43 32,36 23,43 26.5,32 17,25 28.5,25"
        fill="#3b82f6"
        fillOpacity="0.3"
        stroke="#60a5fa"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Center dot */}
      <circle cx="32" cy="30" r="3" fill="#60a5fa" />
    </>
  );
}

/** Shield with magnifying glass — investigation */
function DetectiveBadge() {
  return (
    <>
      <defs>
        <linearGradient id="detective-grad" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c084fc" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path
        d="M32 4L8 14V32C8 46 18 56 32 60C46 56 56 46 56 32V14L32 4Z"
        fill="url(#detective-grad)"
        fillOpacity="0.2"
        stroke="#8b5cf6"
        strokeWidth="2"
      />
      {/* Magnifying glass circle */}
      <circle
        cx="28"
        cy="28"
        r="10"
        fill="#8b5cf6"
        fillOpacity="0.15"
        stroke="#c084fc"
        strokeWidth="2"
      />
      {/* Magnifying glass handle */}
      <line
        x1="35"
        y1="35"
        x2="44"
        y2="44"
        stroke="#c084fc"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Eye in center */}
      <circle cx="28" cy="28" r="3" fill="#c084fc" />
    </>
  );
}

/** Shield with chevrons — authority */
function SergeantBadge() {
  return (
    <>
      <defs>
        <linearGradient id="sgt-grad" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Shield */}
      <path
        d="M32 4L8 14V32C8 46 18 56 32 60C46 56 56 46 56 32V14L32 4Z"
        fill="url(#sgt-grad)"
        fillOpacity="0.2"
        stroke="#f59e0b"
        strokeWidth="2"
      />
      {/* Three chevrons */}
      <polyline
        points="20,22 32,30 44,22"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="20,30 32,38 44,30"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="20,38 32,46 44,38"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

/** Eagle shield — top rank */
function CaptainBadge() {
  return (
    <>
      <defs>
        <linearGradient id="cap-grad" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fca5a5" />
          <stop offset="1" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="cap-star" x1="32" y1="16" x2="32" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {/* Shield with glow */}
      <path
        d="M32 4L8 14V32C8 46 18 56 32 60C46 56 56 46 56 32V14L32 4Z"
        fill="url(#cap-grad)"
        fillOpacity="0.2"
        stroke="#ef4444"
        strokeWidth="2"
      />
      {/* Inner border */}
      <path
        d="M32 10L14 18V32C14 43 22 51 32 54C42 51 50 43 50 32V18L32 10Z"
        fill="none"
        stroke="#ef4444"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      {/* Eagle wings - spread wide */}
      <path
        d="M32 22 L18 18 L22 28 L32 26 L42 28 L46 18 Z"
        fill="#ef4444"
        fillOpacity="0.3"
        stroke="#fca5a5"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Gold star center */}
      <polygon
        points="32,28 34,33 39,33 35,36.5 36.5,42 32,39 27.5,42 29,36.5 25,33 30,33"
        fill="url(#cap-star)"
        stroke="#fbbf24"
        strokeWidth="0.5"
      />
    </>
  );
}
