// An original pixel drawing: each entry is x, y, width, height, colour on a 40 by 38 grid.
type Px = [number, number, number, number, string];
const HAIR = "#a8683f", SKIN = "#f3bd92", SHADE = "#d3946a", PHONES = "#ffc247", HOOD = "#5b7cff", HOOD_DARK = "#3c56c4";
const LID = "#d5ddf7", LID_EDGE = "#ffffff", METAL = "#93a1d1", INK = "#0a1024", DESK = "#5b6ca6", MUG = "#6ee0b8", FRAME = "#33406f";

const art: Px[] = [
  // headphones and head
  [14, 1, 12, 1, PHONES], [12, 2, 16, 1, PHONES], [12, 3, 2, 6, PHONES], [26, 3, 2, 6, PHONES],
  [14, 3, 12, 1, HAIR], [14, 4, 12, 5, HAIR], [14, 9, 1, 3, HAIR], [25, 9, 1, 3, HAIR],
  [15, 8, 10, 9, SKIN], [16, 17, 8, 1, SKIN], [15, 7, 10, 1, HAIR], [15, 8, 4, 1, HAIR], [15, 9, 2, 1, HAIR], [22, 8, 3, 1, HAIR],
  [11, 9, 3, 6, PHONES], [26, 9, 3, 6, PHONES], [11, 9, 1, 6, "#d1901a"], [28, 9, 1, 6, "#d1901a"],
  // glasses, nose and smile
  [15, 10, 4, 4, FRAME], [21, 10, 4, 4, FRAME], [19, 11, 2, 1, FRAME], [16, 11, 2, 2, "#ffffff"], [22, 11, 2, 2, "#ffffff"], [17, 11, 1, 2, INK], [22, 11, 1, 2, INK],
  [19, 14, 2, 1, SHADE], [18, 16, 4, 1, "#b4694e"],
  // hoodie
  [18, 18, 4, 2, SHADE], [14, 18, 4, 2, HOOD_DARK], [22, 18, 4, 2, HOOD_DARK], [11, 20, 18, 1, HOOD], [9, 21, 22, 2, HOOD], [7, 23, 26, 10, HOOD], [7, 32, 26, 2, HOOD_DARK],
  // laptop
  [10, 23, 20, 10, LID], [10, 22, 20, 1, LID_EDGE], [10, 23, 1, 10, LID_EDGE], [8, 33, 24, 1, METAL],
  [8, 29, 2, 3, SKIN], [30, 29, 2, 3, SKIN],
  [14, 25, 2, 1, INK], [15, 26, 2, 1, INK], [16, 27, 2, 1, INK], [15, 28, 2, 1, INK], [14, 29, 2, 1, INK],
  // mug and desk, with runway markings along the edge
  [34, 29, 4, 5, MUG], [38, 30, 1, 3, MUG], [34, 29, 4, 1, "#b5f5de"],
  [0, 34, 40, 2, DESK], [0, 36, 40, 1, "#3a4880"],
  [2, 35, 4, 1, PHONES], [10, 35, 4, 1, PHONES], [18, 35, 4, 1, PHONES], [26, 35, 4, 1, PHONES], [34, 35, 4, 1, PHONES]
];
const rect = ([x, y, w, h, fill]: Px, i: number) => <rect key={i} x={x} y={y} width={w} height={h} fill={fill} />;

export function PixelDev() {
  return (
    <svg className="dev" viewBox="0 0 40 37" shapeRendering="crispEdges" role="img" aria-label="Pixel drawing of a developer with headphones, working on a laptop">
      {art.map(rect)}
      <rect className="cursor" x="20" y="28" width="5" height="2" fill={INK} />
      <g className="steam" fill="#b9c4e6"><rect x="35" y="26" width="1" height="2" /><rect x="36" y="24" width="1" height="2" /></g>
    </svg>
  );
}
