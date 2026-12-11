import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Cart", href: "/cart" },
  { label: "Details & payment", href: "/checkout" },
  { label: "Done", href: undefined },
];

// Where the shopper is on the way to buying: done steps get a tick (and
// link back), the current one is filled, the rest are grey.
const CheckoutSteps = ({ current }: { current: 0 | 1 | 2 }) => (
  <nav aria-label="Checkout steps" className="mb-8">
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((step, i) => {
        const done = i < current;
        const here = i === current;
        const badge = (
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition",
              done && "bg-primary-600 text-white",
              here && "bg-gray-900 text-white ring-4 ring-primary-200",
              !done && !here && "bg-gray-200 text-gray-500",
            )}
          >
            {done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
          </span>
        );
        const text = (
          <span
            className={cn(
              "text-sm font-semibold whitespace-nowrap",
              here ? "text-gray-900" : done ? "text-gray-700" : "text-gray-400",
              !here && "max-sm:sr-only",
            )}
          >
            {step.label}
          </span>
        );
        return (
          <li
            key={step.label}
            aria-current={here ? "step" : undefined}
            className="flex min-w-0 items-center gap-2 sm:gap-3 [&:not(:last-child)]:flex-1"
          >
            {done && step.href ? (
              <Link
                href={step.href}
                className="flex items-center gap-2 rounded-full hover:opacity-80"
              >
                {badge}
                {text}
              </Link>
            ) : (
              <span className="flex items-center gap-2">
                {badge}
                {text}
              </span>
            )}
            {i < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  "h-0.5 min-w-4 flex-1 rounded-full",
                  done ? "bg-primary-600" : "bg-gray-200",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default CheckoutSteps;
