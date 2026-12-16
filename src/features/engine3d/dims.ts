/** M198 proportions in centimetres. X runs along the crankshaft (front = +X), Y up, Z across (+Z exhaust side). */
export const BORE = 8.5;
export const STROKE = 8.8;
export const PITCH = 9.8; // cylinder centre spacing
export const CYL_X = [0, 1, 2, 3, 4, 5].map((i) => (2.5 - i) * PITCH); // cylinder 1 at the front
export const MAIN_X = [0, 1, 2, 3, 4, 5, 6].map((i) => (3 - i) * PITCH);
export const BLOCK_LEN = 64;
export const BLOCK_W = 22;
export const DECK_Y = 0;
export const CRANK_Y = -24;
export const CRANK_R = STROKE / 2;
export const ROD_LEN = 15.6;
export const PISTON_CH = 4; // pin to crown
export const HEAD_H = 9;
export const HEAD_TOP = 0.3 + HEAD_H; // above the gasket
export const CAM_Y = HEAD_TOP + 3;
export const FRONT_X = BLOCK_LEN / 2;
/** Crank throw angles (rad) for a 1-5-3-6-2-4 inline six. */
export const THROW = [0, 240, 120, 120, 240, 0].map((d) => (d * Math.PI) / 180);
