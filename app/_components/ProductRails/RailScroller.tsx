"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// A row of cards that scrolls sideways: swipe on phones, arrows on desktop.
// Each arrow greys out at its end of the row.
const RailScroller = ({
  label,
  header,
  action,
  children,
}: {
  label: string;
  header: ReactNode; // the title block, on the left
  action: ReactNode; // the "View all" link, beside the arrows
  children: ReactNode;
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const row = rowRef.current!;
    const update = () =>
      setEdges({
        start: row.scrollLeft <= 4,
        end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 4,
      });
    update();
    row.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(row);
    return () => {
      row.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  // One "page": the visible width, minus a card's peek
  const go = (dir: 1 | -1) => {
    const row = rowRef.current!;
    row.scrollBy({ left: dir * row.clientWidth * 0.85, behavior: "smooth" });
  };

  const arrow =
    "hidden size-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-800 shadow-sm transition-all hover:border-gray-900 hover:bg-gray-900 hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:flex";

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        {header}
        <div className="flex items-center gap-2">
          <span className="mr-2">{action}</span>
          <button
            type="button"
            className={arrow}
            onClick={() => go(-1)}
            disabled={edges.start}
            aria-label={`Scroll ${label} back`}
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className={arrow}
            onClick={() => go(1)}
            disabled={edges.end}
            aria-label={`Scroll ${label} forward`}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
      <div
        ref={rowRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        className={cn(
          "-mx-4 -mt-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pt-3 pb-6 sm:gap-5",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500",
        )}
      >
        {children}
      </div>
    </div>
  );
};

export default RailScroller;
