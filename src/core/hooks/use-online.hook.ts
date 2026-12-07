"use client";

import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";

const subscribeOnline = onlineManager.subscribe.bind(onlineManager);

export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => onlineManager.isOnline(),
    () => true,
  );
}
