class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | Document | null = null;
  readonly rootMargin: string = "";
  readonly thresholds: ReadonlyArray<number> = [];
  observe = () => {};
  unobserve = () => {};
  disconnect = () => {};
  takeRecords = () => [];
  constructor(_callback: IntersectionObserverCallback, _options?: IntersectionObserverInit) {}
}

globalThis.IntersectionObserver = MockIntersectionObserver;
