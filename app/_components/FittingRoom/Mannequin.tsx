import type { Body } from "./wearables";

// A faceless display mannequin, drawn in SVG on a 200 x 500 stage so the
// body zones in wearables.ts line up with it exactly. Soft light from the top
// left gives it a little volume. The two bodies only differ in proportions.

const C = 100; // centre line

const SHAPE: Record<
  Body,
  { shoulder: number; waist: number; hip: number; leg: number }
> = {
  women: { shoulder: 38, waist: 22, hip: 36, leg: 15 },
  men: { shoulder: 48, waist: 32, hip: 34, leg: 17 },
};

export default function Mannequin({ body }: { body: Body }) {
  const { shoulder: S, waist: W, hip: H, leg: L } = SHAPE[body];

  // Right half of the torso, mirrored for the left half
  const torso = `M ${C - 9} 70 L ${C + 9} 70 L ${C + 9} 86
    C ${C + S - 12} 88 ${C + S} 92 ${C + S} 106
    C ${C + S - 3} 132 ${C + S - 8} 156 ${C + W + 4} 184
    C ${C + W} 202 ${C + W} 214 ${C + W} 222
    C ${C + H} 240 ${C + H + 2} 256 ${C + H} 270
    L ${C - H} 270
    C ${C - H - 2} 256 ${C - H} 240 ${C - W} 222
    C ${C - W} 214 ${C - W} 202 ${C - W - 4} 184
    C ${C - S + 8} 156 ${C - S + 3} 132 ${C - S} 106
    C ${C - S} 92 ${C - S + 12} 88 ${C - 9} 86 Z`;

  const arm = (side: 1 | -1) => {
    const x = (d: number) => C + side * d;
    return `M ${x(S - 2)} 96 C ${x(S + 10)} 104 ${x(S + 12)} 180 ${x(S + 14)} 262
      L ${x(S + 2)} 264 C ${x(S)} 200 ${x(S - 6)} 140 ${x(S - 10)} 118 Z`;
  };

  const leg = (side: 1 | -1) => {
    const x = (d: number) => C + side * d;
    return `M ${x(2)} 268 L ${x(H)} 268 C ${x(H)} 330 ${x(L + 6)} 400 ${x(L + 4)} 454
      L ${x(6)} 454 C ${x(5)} 400 ${x(3)} 330 ${x(2)} 300 Z`;
  };

  const foot = (side: 1 | -1) => {
    const x = (d: number) => C + side * d;
    return `M ${x(6)} 452 L ${x(L + 4)} 452 C ${x(L + 8)} 466 ${x(L + 16)} 474 ${x(L + 16)} 482
      Q ${x(L + 14)} 487 ${x(L + 6)} 487 L ${x(5)} 487 Q ${x(3)} 470 ${x(6)} 452 Z`;
  };

  const hand = (side: 1 | -1) => (
    <ellipse cx={C + side * (S + 8)} cy={274} rx={6.5} ry={11} />
  );

  return (
    <svg
      viewBox="0 0 200 500"
      className="absolute inset-0 size-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mq-body" x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0" stopColor="#f6f2ec" />
          <stop offset="0.55" stopColor="#e2dad0" />
          <stop offset="1" stopColor="#c8bdaf" />
        </linearGradient>
        <radialGradient id="mq-floor" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#111827" stopOpacity="0.22" />
          <stop offset="1" stopColor="#111827" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={C} cy={490} rx={62} ry={8} fill="url(#mq-floor)" />

      <g
        fill="url(#mq-body)"
        stroke="#b8ad9e"
        strokeOpacity="0.35"
        strokeWidth="0.8"
      >
        <path d={leg(-1)} />
        <path d={leg(1)} />
        <path d={foot(-1)} />
        <path d={foot(1)} />
        <path d={arm(-1)} />
        <path d={arm(1)} />
        {hand(-1)}
        {hand(1)}
        <path d={torso} />
        <ellipse cx={C} cy={42} rx={21} ry={26} />
      </g>
      {/* a soft highlight down the left of the torso and head */}
      <g fill="#fff" opacity="0.35">
        <ellipse cx={C - 8} cy={34} rx={7} ry={12} />
        <path
          d={`M ${C - S + 10} 110 C ${C - S + 16} 160 ${C - W} 200 ${C - W + 4} 230 L ${C - W + 10} 228 C ${C - W + 8} 190 ${C - S + 22} 150 ${C - S + 18} 110 Z`}
        />
      </g>
    </svg>
  );
}
