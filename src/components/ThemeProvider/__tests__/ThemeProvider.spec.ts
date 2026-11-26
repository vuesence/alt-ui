import { afterEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "../ThemeProvider";

function nextFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

describe("ThemeProvider", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("writes the resolved theme in one attribute write", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const provider = new ThemeProvider({ root, storageKey: "test-theme" });

    provider.applyTheme("dark");

    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(provider.getTheme()).toBe("dark");
    expect(provider.getResolvedTheme()).toBe("dark");
    root.remove();
  });

  it("suppresses transitions while the new tokens are committed", async () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const provider = new ThemeProvider({ root, storageKey: "test-theme" });

    provider.applyTheme("light");

    expect(root.classList.contains(ThemeProvider.SWITCH_CLASS)).toBe(true);

    await nextFrames();

    expect(root.classList.contains(ThemeProvider.SWITCH_CLASS)).toBe(false);
    root.remove();
  });

  it("resolves the system theme to light or dark", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const provider = new ThemeProvider({ root, storageKey: "test-theme" });

    provider.applyTheme("system");

    expect(["light", "dark"]).toContain(root.getAttribute("data-theme"));
    expect(localStorage.getItem("test-theme")).toBe("system");
    root.remove();
  });
});
