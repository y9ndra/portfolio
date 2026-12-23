import { pcGames } from "./pcGames";

type Box = [left: number, top: number, width: number, height: number];
type Shelf = [left: number, floor: number, width: number, groups: number[], leanDegrees?: number];
export type Design = {
  title: string;
  description: string;
  caseSize?: [length: number, thickness: number];
  frame?: Box;
  screen: Box;
  // Headphones, controller and plant, from left to right.
  props: [number, number, number, number];
  shelves: Shelf[];
  floating?: boolean;
  tabletop?: Box;
};

export const wallUnit: Design = {
    title: "Wall unit", caseSize: [14.4, 2.7],
    description: "A floating cabinet with a long display ledge and two shelves beside the TV.",
    screen: [8, 23, 60, 33.75], props: [78, 33, 77, 70.7],
    floating: true,
    shelves: [
      [7, 13.4, 18, [1], -10], [28, 13.4, 16, [3]], [46, 13.4, 24, [4,5], 7],
      [74, 31.6, 19, [0]], [74, 50.5, 19, [2]],
      [4, 90.5, 29, [6]], [34.95, 90.5, 29, [7], -14], [66, 90.5, 29.65, [8], 9],
    ],
  };
const groups = [[0], [1,2,3,4,5], [6], [7,8,9], [10,11,12], [13,14,15,16], [17,18,19], [20,21,22,23,24], [25,26,27]];
// All measurements use hundredths of the room width, including vertical offsets.
export function arrange(design: Design) {
  const [length, unit] = design.caseSize ?? [10.2, 2.55];
  const size = (id: number) => pcGames[id].kind === "face" ? length * .76 : pcGames[id].kind === "stack" ? length : unit;
  const positions: Record<number, { left: string; top: string; bottom: string; rotate: string; transformOrigin?: string }> = {};
  for (const [x, floor, width, keys, leanDegrees] of design.shelves) {
    if (leanDegrees) {
      const row = keys.flatMap(k => groups[k]);
      // Pack against the bookend or divider. Pivot the free case on its lower
      // corner so its upper corner touches the last vertical case.
      const fromRight = leanDegrees > 0;
      const angle = Math.abs(leanDegrees);
      const offset = length * Math.sin(angle * Math.PI / 180);
      row.forEach((id, index) => {
        const distance = fromRight ? row.length - 1 - index : index;
        const tilted = distance === row.length - 1;
        const inset = distance * unit + (tilted ? offset : 0);
        positions[id] = {
          left: (x + (fromRight ? width - unit - inset : inset)) + "cqw",
          top: (floor - length) + "cqw",
          bottom: "auto",
          transformOrigin: fromRight ? "bottom right" : "bottom left",
          rotate: (tilted ? leanDegrees : 0) + "deg",
        };
      });
      continue;
    }
    const spans = keys.map(k => size(groups[k][0]) * (pcGames[groups[k][0]].kind === "stack" ? 1 : groups[k].length));
    const gap = (width - spans.reduce((sum, n) => sum + n, 0)) / (keys.length + 1);
    let start = x + gap;
    keys.forEach((k, index) => {
      const ids = groups[k];
      ids.forEach((id, i) => {
        const stack = pcGames[id].kind === "stack";
        const lean = !stack && ids.length > 2 && i === ids.length - 1 && gap > 2;
        const left = start + (stack ? [0,.45,-.18][i] : i * unit + (lean ? length * .158 : 0));
        const top = floor - (stack ? (i + 1) * unit : length);
        positions[id] = { left: left + "cqw", top: top + "cqw", bottom: "auto", rotate: lean ? "-9deg" : "0deg" };
      });
      start += spans[index] + gap;
    });
  }
  return positions;
}

export function box([left, top, width, height]: Box) {
  return { left: left + "cqw", top: top + "cqw", width: width + "cqw", height: height + "cqw" };
}
