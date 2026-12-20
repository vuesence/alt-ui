import { createApp, h, nextTick } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AltSegmentGroup from "../AltSegmentGroup.vue";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

function mountGroup(props: Record<string, unknown>) {
  const root = document.createElement("div");
  document.body.appendChild(root);
  const app = createApp({
    render: () => h(AltSegmentGroup, props),
  });
  app.mount(root);
  return {
    root,
    unmount() {
      app.unmount();
      root.remove();
    },
  };
}

describe("AltSegmentGroup tablist associations", () => {
  it("names the tablist and links every tab to the tabpanel", async () => {
    const { root, unmount } = mountGroup({
      items: ["today", "analytics"],
      modelValue: "analytics",
      "onUpdate:modelValue": vi.fn(),
      ariaLabel: "Diary",
      panelId: "diary-panel",
    });
    await nextTick();

    const tablist = root.querySelector('[role="tablist"]');
    expect(tablist?.getAttribute("aria-label")).toBe("Diary");

    const tabs = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    );
    expect(tabs.map((tab) => tab.id)).toEqual([
      "diary-panel-tab-today",
      "diary-panel-tab-analytics",
    ]);
    expect(
      tabs.every((tab) => tab.getAttribute("aria-controls") === "diary-panel")
    ).toBe(true);
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");

    unmount();
  });

  it("keeps the previous markup when no accessible name or panel id is given", async () => {
    const { root, unmount } = mountGroup({ items: ["first", "second"] });
    await nextTick();

    expect(
      root.querySelector('[role="tablist"]')?.hasAttribute("aria-label")
    ).toBe(false);
    const tabs = Array.from(
      root.querySelectorAll<HTMLButtonElement>('[role="tab"]')
    );
    expect(tabs.every((tab) => !tab.hasAttribute("id"))).toBe(true);
    expect(tabs.every((tab) => !tab.hasAttribute("aria-controls"))).toBe(true);

    unmount();
  });
});
