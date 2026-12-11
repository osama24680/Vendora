"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface NavDropdownProps {
  /** What the trigger button shows (label, avatar, chevron...) */
  trigger: ReactNode;
  triggerClassName?: string;
  /** Which side the panel lines up with */
  align?: "left" | "right";
  className?: string;
  children: ReactNode;
}

/**
 * Navbar dropdown: opens on hover, focus or click, and closes as soon as an
 * item inside it is clicked (also on mouse leave, Escape or a click outside).
 * Children can be server components (e.g. CategoryMenu).
 * Inside the trigger, use `group-data-[open=true]:` to style the open state.
 */
const NavDropdown = ({
  trigger,
  triggerClassName,
  align = "left",
  className,
  children,
}: NavDropdownProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pointerRef = useRef(""); // "mouse" | "touch" | "pen" | "" (keyboard)
  const panelId = useId();

  // While open: close on Escape or on a click/tap outside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // A link or button inside the panel was used: close right away
  function closeOnItem(e: React.MouseEvent) {
    if (!(e.target as HTMLElement).closest("a, button")) return;
    setOpen(false);
    // Drop focus so the menu doesn't stay "focused" open
    (document.activeElement as HTMLElement | null)?.blur();
  }

  return (
    <div
      ref={rootRef}
      data-open={open}
      // Hover only for a real mouse: touch fires these too, around a tap
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onBlur={(e) => {
        // Focus left the whole dropdown (keyboard Tab)
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
      className={cn("group relative", className)}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onPointerDown={(e) => (pointerRef.current = e.pointerType)}
        onClick={() => {
          // Mouse: hover already opened it, so a click keeps it open.
          // Touch and keyboard: the click toggles it.
          if (pointerRef.current === "mouse") setOpen(true);
          else setOpen((o) => !o);
          pointerRef.current = "";
        }}
        className={triggerClassName}
      >
        {trigger}
      </button>

      <div
        id={panelId}
        onClick={closeOnItem}
        className={cn(
          "absolute top-full z-50 pt-2 transition-all duration-200",
          align === "right" ? "right-0" : "left-0",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0",
        )}
      >
        <div className="min-w-56 rounded-2xl border border-gray-100 bg-white p-2 shadow-lift">
          {children}
        </div>
      </div>
    </div>
  );
};

export default NavDropdown;
