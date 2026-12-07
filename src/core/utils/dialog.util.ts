export function setupDialogLightDismiss(dialog: HTMLDialogElement): () => void {
  if ("closedBy" in dialog) return () => {};

  let pressedOutside = false;

  function isOutside(event: PointerEvent): boolean {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }

  function handlePointerDown(event: PointerEvent) {
    pressedOutside = event.button === 0 && event.target === dialog && isOutside(event);
  }

  function handlePointerUp(event: PointerEvent) {
    const shouldClose = pressedOutside && event.button === 0 && event.target === dialog && isOutside(event);
    pressedOutside = false;
    if (shouldClose) dialog.close();
  }

  dialog.addEventListener("pointerdown", handlePointerDown);
  dialog.addEventListener("pointerup", handlePointerUp);
  return () => {
    dialog.removeEventListener("pointerdown", handlePointerDown);
    dialog.removeEventListener("pointerup", handlePointerUp);
  };
}
