// @vitest-environment jsdom
import React from "react";
import { it, vi, expect } from "vitest";
import { render, fireEvent } from "@testing-library/react";
import { Range } from "../components/ui/Range";
it("rejects out of range numeric input and dispatches valid values", () => {
  const change = vi.fn();
  const screen = render(<Range label="Weight" value={0} onChange={change} />);
  fireEvent.change(screen.getByLabelText("Weight value"), {
    target: { value: "9" },
  });
  expect(change).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText("Weight"), {
    target: { value: "0.75" },
  });
  expect(change).toHaveBeenCalledWith(0.75);
});
