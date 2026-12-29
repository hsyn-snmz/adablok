export interface Point {
  x: number;
  y: number;
}

/** Joins the points with straight lines and round corners. */
export function wirePath(points: Point[], radius = 14): string {
  const [first, ...rest] = points;
  if (!first) return '';
  let d = `M${first.x} ${first.y}`;
  rest.forEach((point, index) => {
    const next = rest[index + 1];
    const previous = index === 0 ? first : rest[index - 1]!;
    if (!next) {
      d += `L${point.x} ${point.y}`;
      return;
    }
    const before = Math.hypot(point.x - previous.x, point.y - previous.y);
    const after = Math.hypot(next.x - point.x, next.y - point.y);
    const r = Math.min(radius, before / 2, after / 2);
    if (r < 0.01) return;
    const start = {
      x: point.x - ((point.x - previous.x) / before) * r,
      y: point.y - ((point.y - previous.y) / before) * r,
    };
    const end = { x: point.x + ((next.x - point.x) / after) * r, y: point.y + ((next.y - point.y) / after) * r };
    d += `L${start.x} ${start.y}Q${point.x} ${point.y} ${end.x} ${end.y}`;
  });
  return d;
}

/** Direction of the first step of a wire, used to lay its plug along it. */
function angle(from: Point, to: Point): number {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI - 90;
}

function Plug({ at, toward }: { at: Point; toward: Point }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${angle(at, toward)})`}>
      <rect x="-6" y="-5" width="12" height="25" rx="4.5" fill="#23272E" />
      <path d="M-2.5 0V14" stroke="#7C8593" strokeWidth="1.8" strokeLinecap="round" opacity=".7" />
    </g>
  );
}

export function WireArt({ points, color }: { points: Point[]; color: string }) {
  const first = points[0];
  const second = points[1];
  if (!first || !second) return null;
  const last = points[points.length - 1]!;
  const beforeLast = points[points.length - 2]!;
  const d = wirePath(points);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} transform="translate(3 4)" stroke="#1F2438" strokeWidth="9" opacity=".16" />
      <path d={d} stroke={color} strokeWidth="9" />
      <path d={d} stroke="#000" strokeWidth="9" opacity=".18" />
      <path d={d} stroke={color} strokeWidth="6.4" />
      <path d={d} transform="translate(-1.4 -.6)" stroke="#fff" strokeWidth="1.6" opacity=".45" />
      <Plug at={first} toward={second} />
      <Plug at={last} toward={beforeLast} />
    </g>
  );
}
