import { describe, expect, it } from "vitest";
import { classifyHand, createStabilizer, type Pt } from "./gestures";

/** Mano sintética: muñeca abajo, dedos hacia arriba. `fingers` = extendidos; `thumb` = dirección del pulgar. */
function hand(fingers: boolean, thumb: "up" | "down" | "side"): Pt[] {
  const lm: Pt[] = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.8 }));
  lm[0] = { x: 0.5, y: 0.8 };
  const mcpX = [0.46, 0.5, 0.54, 0.58];
  [5, 9, 13, 17].forEach((m, i) => {
    lm[m] = { x: mcpX[i], y: 0.62 };
    const len = fingers ? 0.22 : 0.0;
    const tip = m + 3;
    lm[tip] = { x: mcpX[i], y: fingers ? 0.62 - len : 0.7 };
  });
  lm[4] =
    thumb === "up" ? { x: 0.4, y: 0.4 } : thumb === "down" ? { x: 0.4, y: 0.95 } : { x: 0.3, y: 0.66 };
  return lm;
}

describe("gestos universales", () => {
  it("palma abierta", () => expect(classifyHand(hand(true, "side"))).toBe("open_palm"));
  it("pulgar arriba", () => expect(classifyHand(hand(false, "up"))).toBe("thumb_up"));
  it("pulgar abajo", () => expect(classifyHand(hand(false, "down"))).toBe("thumb_down"));
  it("puño sin pulgar extendido no es gesto", () => expect(classifyHand(hand(false, "side"))).toBeNull());
  it("datos incompletos → null", () => expect(classifyHand([{ x: 0, y: 0 }])).toBeNull());
});

describe("estabilizador", () => {
  it("solo emite tras N cuadros iguales y una sola vez", () => {
    const s = createStabilizer(3, 2);
    expect([s.update("thumb_up"), s.update("thumb_up"), s.update("thumb_up"), s.update("thumb_up")]).toEqual([null, null, "thumb_up", null]);
  });
  it("un parpadeo del detector reinicia la cuenta", () => {
    const s = createStabilizer(3, 2);
    s.update("thumb_up"); s.update("thumb_up"); s.update(null); s.update("thumb_up");
    expect(s.update("thumb_up")).toBeNull();
  });
  it("puede repetirse tras quitar la mano", () => {
    const s = createStabilizer(2, 2);
    s.update("open_palm"); expect(s.update("open_palm")).toBe("open_palm");
    s.update(null); s.update(null);
    s.update("open_palm"); expect(s.update("open_palm")).toBe("open_palm");
  });
  it("cambiar de gesto emite el nuevo", () => {
    const s = createStabilizer(2, 5);
    s.update("thumb_up"); s.update("thumb_up");
    s.update("thumb_down"); expect(s.update("thumb_down")).toBe("thumb_down");
  });
});
