/**
 * media-core deliberately compiles with `lib: ["ES2020"]` only (no "dom",
 * no "node") so the compiler itself enforces that this package stays
 * platform-agnostic -- see tsconfig.json. That means ambient globals like
 * `console` aren't typed by default. We declare only the sliver we use.
 * Every real JS environment (browser, Node, React Native/Hermes) provides
 * this at runtime; we're only teaching the type checker about it.
 */
declare const console: {
  log(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
};
