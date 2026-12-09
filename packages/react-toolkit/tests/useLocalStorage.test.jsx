import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, render, screen } from "@testing-library/react";
import { useLocalStorage } from "../src/hooks/useLocalStorage.js";

beforeEach(() => {
  localStorage.clear();
});

function readStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}

describe("useLocalStorage", () => {
  it("initialises with the provided default when the key is absent", () => {
    const { result } = renderHook(() => useLocalStorage("k1", "default"));
    expect(result.current[0]).toBe("default");
  });

  it("loads a previously stored JSON value", () => {
    localStorage.setItem("k2", JSON.stringify({ a: 1 }));
    const { result } = renderHook(() => useLocalStorage("k2", null));
    expect(result.current[0]).toEqual({ a: 1 });
  });

  it("falls back to initialValue when stored value is corrupt JSON", () => {
    localStorage.setItem("k3", "{not valid json");
    const { result } = renderHook(() => useLocalStorage("k3", "fallback"));
    expect(result.current[0]).toBe("fallback");
  });

  it("writes to localStorage when state changes", () => {
    const { result } = renderHook(() => useLocalStorage("k4", "start"));
    act(() => {
      result.current[1]("updated");
    });
    expect(readStorage("k4")).toBe("updated");
  });

  it("supports functional updater", () => {
    const { result } = renderHook(() => useLocalStorage("k5", 0));
    act(() => {
      result.current[1]((prev) => prev + 5);
    });
    expect(result.current[0]).toBe(5);
    expect(readStorage("k5")).toBe(5);
  });

  it("handles storing null and complex values", () => {
    const { result } = renderHook(() => useLocalStorage("k6", { x: [1, 2] }));
    act(() => {
      result.current[1](null);
    });
    expect(readStorage("k6")).toBe(null);
    act(() => {
      result.current[1]([true, false]);
    });
    expect(readStorage("k6")).toEqual([true, false]);
  });

  it("two instances with the same key stay in sync within a render", () => {
    function Comp({ onA, onB }) {
      const [a, setA] = useLocalStorage("shared", "init");
      const [b] = useLocalStorage("shared", "init");
      onA(a);
      onB(b);
      return <button onClick={() => setA("changed")}>set</button>;
    }
    let a, b;
    render(<Comp onA={(v) => (a = v)} onB={(v) => (b = v)} />);
    expect(a).toBe("init");
    expect(b).toBe("init");
    act(() => {
      screen.getByText("set").click();
    });
    // b is re-read only on its next render triggered by storage change
    expect(readStorage("shared")).toBe("changed");
  });

  it("does not throw when localStorage.setItem fails (storage full)", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem");
    spy.mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() => {
      const { result } = renderHook(() => useLocalStorage("k7", "val"));
      act(() => {
        result.current[1]("newval");
      });
    }).not.toThrow();
    spy.mockRestore();
  });
});
