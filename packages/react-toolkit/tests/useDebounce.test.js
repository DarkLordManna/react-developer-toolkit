import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDebounce } from "../src/hooks/useDebounce.js";

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the initial value immediately", () => {
    const { result } = renderHook(({ value }) => useDebounce(value, 100), {
      initialProps: { value: "start" },
    });
    expect(result.current[0]).toBe("start");
    expect(result.current[2]).toBe(true); // isDebouncing right after mount
  });

  it("updates the debounced value after the delay", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "a", delay: 200 } }
    );

    act(() => {
      rerender({ value: "b", delay: 200 });
    });
    // before timer fires
    expect(result.current[0]).toBe("a");
    expect(result.current[2]).toBe(true);

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current[0]).toBe("b");
    expect(result.current[2]).toBe(false);
  });

  it("resets the timer when the value changes before delay elapses", () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: "a" } }
    );

    act(() => {
      vi.advanceTimersByTime(300);
      rerender({ value: "b" });
    });
    // 300ms of the first timer passed, but a new timer started for "b"
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current[0]).toBe("a"); // still old value — b hasn't fired yet

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current[0]).toBe("b");
  });

  it("setDebounced sets the value immediately without waiting", () => {
    const { result } = renderHook(() => useDebounce("a", 5000));
    act(() => {
      result.current[1]("now");
    });
    expect(result.current[0]).toBe("now");
    expect(result.current[2]).toBe(false);
  });

  it("cleans up the timer on unmount", () => {
    vi.spyOn(globalThis, "clearTimeout");
    const { unmount } = renderHook(() => useDebounce("a", 100));
    unmount();
    // If the cleanup ran, clearTimeout should have been called at least once
    expect(globalThis.clearTimeout).toHaveBeenCalled();
  });
});
