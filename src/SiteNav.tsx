import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type NavItem = {
  label: string;
  href: string;
  /** "page" on the exact page, "true" on a page inside the item's section. */
  current?: "page" | "true";
};

/**
 * Primary navigation (issue #57). At 768px and up the links sit inline.
 * Below that, a native disclosure button ("Menu") shows them as a vertical
 * list: aria-expanded and aria-controls on the button, the closed list is
 * display: none, Escape closes and returns focus, and there's no focus trap.
 */
export function SiteNav({ items }: { items: readonly NavItem[] }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;

    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <nav
      ref={containerRef}
      className="site-nav"
      aria-label="Primary"
      data-open={open ? "true" : "false"}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={buttonRef}
        type="button"
        className="site-nav-toggle"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
      >
        Menu
        <span className="site-nav-toggle-icon" aria-hidden="true" />
      </button>
      <ul id={listId} className="site-nav-list">
        {items.map((item) => (
          <li key={item.label}>
            <a
              href={item.href}
              aria-current={item.current}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
