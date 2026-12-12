import "@testing-library/jest-dom/vitest";

// jsdom no implementa canvas 2D.
HTMLCanvasElement.prototype.getContext = (() => null) as never;
HTMLMediaElement.prototype.play = (() => Promise.resolve()) as never;
