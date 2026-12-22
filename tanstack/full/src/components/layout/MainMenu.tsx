"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useCurrentPath } from "../../framework";
import { cn } from "../../utils/cn";
import { hrefOf } from "../atoms/hrefOf";
import { Link } from "../atoms/Link";
import { isCurrent } from "./menuLinks";
import type { MenuItemSchema } from "./siteHeader.val";

const ITEM =
  "font-body text-(length:--step-minus-1) font-semibold no-underline transition-colors";
const IDLE = "text-fg-muted hover:text-fg";
const ACTIVE = "text-fg";

type MenuLink = Exclude<MenuItemSchema, { type: "group" }>;

function MenuLinkItem({
  link,
  path,
  className,
  onNavigate,
}: {
  link: MenuLink;
  path: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const href = hrefOf(link);
  const current = isCurrent(href, path);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cn(ITEM, current ? ACTIVE : IDLE, className)}
      onClick={onNavigate}
    >
      {link.label}
    </Link>
  );
}

/**
 * A dropdown of links, from a `group` in the menu. Opens on click (and on
 * Enter or Space, being a button), closes on Escape, on a click outside it,
 * and when the page changes.
 */
function MenuGroup({
  group,
  path,
}: {
  group: Extract<MenuItemSchema, { type: "group" }>;
  path: string;
}) {
  // Open on the page it was opened on: a new page closes it, with no effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (next: boolean) => setOpenOn(next ? path : null);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === "Escape"
          : !ref.current?.contains(event.target as Node)
      ) {
        setOpenOn(null);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  const current = group.items.some((link) => isCurrent(hrefOf(link), path));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cn(
          ITEM,
          current ? ACTIVE : IDLE,
          "inline-flex cursor-pointer items-center gap-1",
        )}
      >
        {group.label}
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
        >
          <path
            d="M4 6l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
          />
        </svg>
      </button>
      <ul
        id={id}
        hidden={!open}
        className="absolute top-full left-0 z-10 mt-2 min-w-48 rounded-theme border border-border bg-raised p-2 shadow-lg"
      >
        {group.items.map((link, index) => (
          <li key={index}>
            <MenuLinkItem
              link={link}
              path={path}
              className="block rounded-theme px-3 py-2 hover:bg-subtle"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The menu on a wide screen: a row of links and dropdowns. */
export function DesktopMenu({
  items,
  className,
}: {
  items: readonly MenuItemSchema[];
  className?: string;
}) {
  const path = useCurrentPath();
  if (items.length === 0) return null;
  return (
    <nav
      aria-label="Main"
      className={cn("hidden items-center gap-x-5 md:flex", className)}
    >
      {items.map((item, index) =>
        item.type === "group" ? (
          <MenuGroup key={index} group={item} path={path} />
        ) : (
          <MenuLinkItem key={index} link={item} path={path} />
        ),
      )}
    </nav>
  );
}

/**
 * The menu on a phone: a button that opens every link in a panel under the
 * header, groups as headed lists. `extra` (the header's button) goes at the
 * end of the panel. The panel is positioned against the header, which is
 * `relative` or `sticky`.
 */
export function MobileMenu({
  items,
  extra,
  className,
}: {
  items: readonly MenuItemSchema[];
  extra?: React.ReactNode;
  className?: string;
}) {
  const path = useCurrentPath();
  // As in `MenuGroup`: open only on the page it was opened on.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (next: boolean) => setOpenOn(next ? path : null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenOn(null);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  if (items.length === 0 && !extra) return null;
  const close = () => setOpen(false);
  return (
    <div className={cn("md:hidden", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? "Close the menu" : "Open the menu"}
        onClick={() => setOpen(!open)}
        className="inline-flex size-10 cursor-pointer items-center justify-center rounded-theme text-fg hover:bg-subtle"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-6">
          <path
            d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <nav
        id={id}
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-bg"
      >
        <ul className="mx-auto flex w-full max-w-[72rem] flex-col gap-1 px-5 py-4 sm:px-8">
          {items.map((item, index) =>
            item.type === "group" ? (
              <li key={index} className="pt-2">
                <p className="px-1 py-2 font-body text-(length:--step-minus-1) font-semibold text-fg-muted">
                  {item.label}
                </p>
                <ul className="flex flex-col gap-1 border-l border-border pl-3">
                  {item.items.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <MenuLinkItem
                        link={link}
                        path={path}
                        onNavigate={close}
                        className="block px-1 py-2 text-(length:--step-0)"
                      />
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={index}>
                <MenuLinkItem
                  link={item}
                  path={path}
                  onNavigate={close}
                  className="block px-1 py-2 text-(length:--step-0)"
                />
              </li>
            ),
          )}
          {extra && <li className="pt-3">{extra}</li>}
        </ul>
      </nav>
    </div>
  );
}
