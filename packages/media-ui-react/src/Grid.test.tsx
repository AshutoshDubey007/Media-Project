import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Grid } from "./Grid.js";

// Deliberately NOT importing anything from media-core or media-react here.
// This file is itself proof of the "independent of core/wrappers" constraint.

interface FakeItem {
  id: string;
  label: string;
}

const fakeItems: FakeItem[] = [
  { id: "1", label: "First" },
  { id: "2", label: "Second" },
];

describe("Grid", () => {
  it("renders items via renderItem with plain fake data", () => {
    render(
      <Grid
        items={fakeItems}
        getKey={(item) => item.id}
        hasNextPage={false}
        onLoadMore={vi.fn()}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    expect(screen.getByText("First")).toBeTruthy();
    expect(screen.getByText("Second")).toBeTruthy();
  });

  it("renders a sentinel when hasNextPage is true", () => {
    render(
      <Grid
        items={fakeItems}
        getKey={(item) => item.id}
        hasNextPage={true}
        onLoadMore={vi.fn()}
        renderItem={(item) => <span>{item.label}</span>}
      />
    );

    expect(screen.getByTestId("grid-sentinel")).toBeTruthy();
  });
});
