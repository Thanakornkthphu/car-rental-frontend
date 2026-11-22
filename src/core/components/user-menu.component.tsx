"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { LogOut, UserRound } from "lucide-react";
import type { User } from "@/core/types/user.type";
import { Button } from "@/core/components/button.component";
import styles from "./user-menu.module.css";

interface UserMenuProps {
  user: User;
  onLogoutAction: () => void;
}

function positionMenu(menu: HTMLDivElement, trigger: HTMLButtonElement) {
  if ("popover" in HTMLElement.prototype && CSS.supports("position-area: block-end")) return;
  const gap = 8;
  const rect = trigger.getBoundingClientRect();
  const left = Math.max(gap, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - gap));
  const top = rect.bottom + gap + menu.offsetHeight <= window.innerHeight
    ? rect.bottom + gap
    : Math.max(gap, rect.top - menu.offsetHeight - gap);
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
}

export function UserMenu({ user, onLogoutAction }: UserMenuProps) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const enterOnOpen = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  function items() {
    return Array.from(groupRef.current?.querySelectorAll<HTMLElement>("[data-account-menu-item]") ?? []);
  }

  function isMenuOpen() {
    const menu = menuRef.current;
    if (!menu) return false;
    return typeof menu.showPopover === "function" ? menu.matches(":popover-open") : menu.hasAttribute("data-fallback-open");
  }

  function closeMenu() {
    const menu = menuRef.current;
    if (!menu) return;
    if (typeof menu.hidePopover === "function") menu.hidePopover();
    else {
      delete menu.dataset.fallbackOpen;
      setIsOpen(false);
    }
  }

  function dismissMenu() {
    triggerRef.current?.focus();
    closeMenu();
  }

  useEffect(() => {
    if (!("focusGroup" in HTMLElement.prototype)) {
      groupRef.current?.setAttribute("role", "menu");
      groupRef.current?.querySelectorAll("[data-account-menu-item]").forEach((item) => {
        item.setAttribute("role", "menuitem");
        item.setAttribute("tabindex", "-1");
      });
    }
    if (!("ToggleEvent" in window) || !("source" in ToggleEvent.prototype)) {
      const anchorName = `--account-${menuId.replace(/\W/g, "")}`;
      triggerRef.current?.style.setProperty("anchor-name", anchorName);
      menuRef.current?.style.setProperty("position-anchor", anchorName);
    }
  }, [menuId]);

  useEffect(() => {
    if (!isOpen) return;
    function reposition() {
      if (menuRef.current && triggerRef.current) positionMenu(menuRef.current, triggerRef.current);
    }
    function closeOutside(event: PointerEvent) {
      if (!("popover" in HTMLElement.prototype) && !rootRef.current?.contains(event.target as Node)) {
        delete menuRef.current?.dataset.fallbackOpen;
        setIsOpen(false);
      }
    }
    window.addEventListener("resize", reposition);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      window.removeEventListener("resize", reposition);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [isOpen]);

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      dismissMenu();
      return;
    }
    const keys = "focusGroup" in HTMLElement.prototype ? ["Home", "End"] : ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const menuItems = items();
    const current = menuItems.indexOf(document.activeElement as HTMLElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? menuItems.length - 1
      : (current + (event.key === "ArrowUp" ? -1 : 1) + menuItems.length) % menuItems.length;
    menuItems[next]?.focus();
  }

  return (
    <div ref={rootRef} data-testid="nav-account-menu" onKeyDownCapture={(event) => {
      if (event.key === "Tab") closeMenu();
    }} onBlurCapture={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu();
    }}>
      <button
        ref={triggerRef}
        id={`${menuId}-trigger`}
        type="button"
        data-testid="nav-profile-menu-button"
        aria-label={`Account menu for ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        {...{ commandfor: menuId, command: "toggle-popover" }}
        className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:border-brand aria-expanded:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        onKeyDown={(event) => {
          if (event.key === "Escape" && isMenuOpen()) {
            event.preventDefault();
            closeMenu();
            return;
          }
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          if (isMenuOpen()) items()[0]?.focus();
          else triggerRef.current?.click();
        }}
        onClick={(event) => {
          enterOnOpen.current = event.detail === 0;
          if ("commandForElement" in HTMLButtonElement.prototype) return;
          event.preventDefault();
          const menu = menuRef.current;
          if (!menu) return;
          if (isMenuOpen()) return closeMenu();
          if (typeof menu.showPopover === "function") {
            (menu.showPopover as (options: { source: HTMLButtonElement }) => void)({ source: event.currentTarget });
          }
          else {
            menu.dataset.fallbackOpen = "";
            setIsOpen(true);
            positionMenu(menu, event.currentTarget);
            if (enterOnOpen.current) items()[0]?.focus();
          }
        }}
      >
        {user.avatarUrl && user.avatarUrl !== failedAvatarUrl ? (
          <Image src={user.avatarUrl} alt="" width={36} height={36} unoptimized className="size-full object-cover" onError={() => setFailedAvatarUrl(user.avatarUrl ?? null)} />
        ) : <UserRound className="size-5" aria-hidden="true" />}
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        data-testid="nav-profile-menu"
        className={styles.panel}
        onToggle={(event) => {
          const open = event.newState === "open";
          setIsOpen(open);
          if (open && triggerRef.current) {
            positionMenu(event.currentTarget, triggerRef.current);
            if (enterOnOpen.current) items()[0]?.focus();
            enterOnOpen.current = false;
          }
        }}
      >
        <div className="border-b border-border px-3 py-4">
          <p className="truncate font-medium text-foreground">{user.name}</p>
          <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div
          ref={groupRef}
          {...{ focusgroup: "menu nomemory" }}
          aria-labelledby={`${menuId}-trigger`}
          data-testid="nav-profile-menu-options"
          className="pt-2"
          onKeyDown={handleMenuKeyDown}
          onPointerMove={(event) => (event.target as HTMLElement).closest<HTMLElement>("[data-account-menu-item]")?.focus({ preventScroll: true })}
        >
          <Link href="/profile" data-account-menu-item data-testid="nav-manage-profile-link" className="flex min-h-12 items-center gap-3 rounded-button-full px-3 text-sm text-foreground hover:bg-surface focus-visible:outline-2 focus-visible:outline-brand" onClick={dismissMenu}>
            <UserRound className="size-4 shrink-0" aria-hidden="true" />
            Manage your profile
          </Link>
          <form action={onLogoutAction} aria-label="Log out" data-testid="nav-logout-form">
            <Button data-account-menu-item testId="nav-logout-button" variant="ghost" type="submit" className="h-12! w-full justify-start px-3" onClick={dismissMenu}>
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              Logout
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
