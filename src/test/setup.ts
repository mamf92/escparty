// Vitest setup, loaded once per test file (see `test.setupFiles` in
// vite.config.ts).
//
// `globals` is deliberately off, so tests import `describe`/`it`/`expect`
// from `vitest` explicitly. Two consequences handled here:
//   - jest-dom's matchers are registered through its `/vitest` entry point,
//     which also augments Vitest's `Assertion` type.
//   - React Testing Library only auto-cleans up when globals are on, so the
//     unmount has to be wired manually or one test's DOM leaks into the next.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Rendering a lazy route can pull in the Firestore client through a transitive
// import. Unit tests must never initialise a real app or use developer credentials.
// Suites that exercise database calls supply their own Firestore doubles.
// Playwright exercises the real SDK against the local emulator separately.
vi.mock("../firebase", () => ({ db: {} }));

afterEach(() => {
  cleanup();
});

// jsdom has no canvas: without this, every screen's <Stage /> would log
// "Not implemented: HTMLCanvasElement.prototype.getContext". With no
// context the stage is its CSS background alone, as in an old browser.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];
