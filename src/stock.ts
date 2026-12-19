/** Multi-unit stock for the case study demo: everything is held in the base unit (metres), so units can't drift apart. */
export const UNITS = [
  { name: 'roll', plural: 'rolls', size: 50 },
  { name: 'metre', plural: 'metres', size: 1 },
];
export const START = 500;

/** Four decimal places, like the real system, so repeated conversions stay stable. */
export const round4 = (n: number) => Math.round(n * 1e4) / 1e4;
const show = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 4 });
export const inUnit = (base: number, size: number) => show(round4(base / size));
export const count = (n: number, u: (typeof UNITS)[number]) => `${show(n)} ${n === 1 ? u.name : u.plural}`;

/** 475 -> "9 rolls, 25 metres" */
export function describe(base: number) {
  const [roll, metre] = UNITS;
  const rolls = Math.floor(round4(base / roll.size));
  const rest = round4(base - rolls * roll.size);
  return [rolls && count(rolls, roll), rest && count(rest, metre)].filter(Boolean).join(', ') || 'nothing left';
}
