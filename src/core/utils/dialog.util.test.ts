import assert from "node:assert/strict";
import { test } from "node:test";
import { setupDialogLightDismiss } from "./dialog.util";

class TestDialog extends EventTarget {
  closeCount = 0;

  getBoundingClientRect() {
    return { left: 100, right: 300, top: 100, bottom: 300 };
  }

  close() {
    this.closeCount++;
  }

  pointer(type: "pointerdown" | "pointerup", x: number, y: number, button = 0) {
    const event = new Event(type);
    Object.defineProperties(event, { clientX: { value: x }, clientY: { value: y }, button: { value: button } });
    this.dispatchEvent(event);
  }
}

function setup() {
  const dialog = new TestDialog();
  const cleanup = setupDialogLightDismiss(dialog as unknown as HTMLDialogElement);
  return { dialog, cleanup };
}

test("closes on a primary pointer press and release on the backdrop", () => {
  const { dialog, cleanup } = setup();
  dialog.pointer("pointerdown", 50, 50);
  dialog.pointer("pointerup", 50, 50);
  assert.equal(dialog.closeCount, 1);
  cleanup();
});

test("does not close when clicking the dialog's own padding", () => {
  const { dialog, cleanup } = setup();
  dialog.pointer("pointerdown", 110, 110);
  dialog.pointer("pointerup", 110, 110);
  assert.equal(dialog.closeCount, 0);
  cleanup();
});

test("does not dismiss text-selection drags from the content to the backdrop or vice versa", () => {
  const { dialog, cleanup } = setup();
  dialog.pointer("pointerdown", 150, 150);
  dialog.pointer("pointerup", 50, 50);
  dialog.pointer("pointerdown", 50, 50);
  dialog.pointer("pointerup", 150, 150);
  assert.equal(dialog.closeCount, 0);
  cleanup();
});

test("ignores secondary clicks and removes its listeners on cleanup", () => {
  const { dialog, cleanup } = setup();
  dialog.pointer("pointerdown", 50, 50, 2);
  dialog.pointer("pointerup", 50, 50, 2);
  assert.equal(dialog.closeCount, 0);
  cleanup();
  dialog.pointer("pointerdown", 50, 50);
  dialog.pointer("pointerup", 50, 50);
  assert.equal(dialog.closeCount, 0);
});

test("uses native dismissal without installing a second fallback when closedBy is supported", () => {
  const dialog = new TestDialog();
  Object.defineProperty(dialog, "closedBy", { value: "any" });
  const cleanup = setupDialogLightDismiss(dialog as unknown as HTMLDialogElement);
  dialog.pointer("pointerdown", 50, 50);
  dialog.pointer("pointerup", 50, 50);
  assert.equal(dialog.closeCount, 0);
  cleanup();
});
