import type { ReactNode } from "react";
import { each } from "./each";

/** 飾りの絵。意味は、そばの文字か、ボタンの名前で伝える。 */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const line = (path: string) => () => (
  <Icon>
    <path d={path} />
  </Icon>
);

export const CloseIcon = line("M6 6l12 12M18 6L6 18");
export const BackIcon = line("M15 5l-7 7 7 7");
export const CheckIcon = line("M5 13l4 4L19 7");
export const DownIcon = line("M6 9l6 6 6-6");
export const TocIcon = line("M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01");
export const WordsIcon = line("M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11");
export const OverviewIcon = () => (
  <Icon>
    <rect x="4" y="4" width="16" height="7" rx="2" />
    <rect x="4" y="14" width="7" height="6" rx="2" />
    <rect x="14" y="14" width="6" height="6" rx="2" />
  </Icon>
);

type Shape = { path: string; circles?: readonly [x: number, y: number, r: number][]; box?: string };

/** 章の絵。1章から順に並べる。`box` は角の丸い四角の、左、上、幅、高さ */
const CHAPTER_SHAPES: readonly Shape[] = [
  { path: "M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4", box: "7 7 10 10" },
  { path: "M4 20h5v-5h5v-5h5V4" },
  {
    path: "M7.3 11l9.4-4M7.3 13l9.4 4",
    circles: [
      [5, 12, 2.5],
      [19, 6, 2.5],
      [19, 18, 2.5],
    ],
  },
  { path: "M4 10h16M10 10v9", box: "4 5 16 14" },
  { path: "M4 18a8 8 0 1 1 16 0M12 18l4-6" },
  { path: "M8 11V8a4 4 0 0 1 8 0v3", box: "5 11 14 9" },
  { path: "M13 3L5 14h6l-1 7 8-11h-6z" },
  { path: "M15 15l5 5", circles: [[10.5, 10.5, 6]] },
  { path: "M6 21V4M6 5h11l-2.5 4L17 13H6" },
  { path: "M5 20V5h9v15M14 10h5v10M3 20h18M8 9h3M8 13h3" },
  { path: "M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5z" },
];

export function ChapterIcon({ chapter }: { chapter: number }) {
  const shape = CHAPTER_SHAPES[chapter - 1];
  if (!shape) return null;
  const [x, y, width, height] = shape.box?.split(" ") ?? [];
  return (
    <Icon>
      {shape.box && <rect x={x} y={y} width={width} height={height} rx="2" />}
      {each(shape.circles ?? [], ([cx, cy, r]) => (
        <circle cx={cx} cy={cy} r={r} />
      ))}
      <path d={shape.path} />
    </Icon>
  );
}
