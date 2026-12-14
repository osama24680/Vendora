import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "cn";
import { GOVERNORATES } from "@/lib/governorates";

// The address "City" field as a list of Egypt's 27 governorates, so every
// address can be placed on the delivery map. Styled like <Input>; an older
// address typed by hand still shows as its own choice.
function GovernorateSelect({
  className,
  value,
  ...props
}: Omit<React.ComponentProps<"select">, "children">) {
  const current = typeof value === "string" ? value : "";
  const known = GOVERNORATES.some((g) => g.name === current);
  return (
    // not positioned itself: the form's own icon (positioned) stays on top
    <span className="block">
      <select
        data-slot="input"
        value={current}
        className={cn(
          "h-8 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent px-2.5 pr-10 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
          !current && "text-gray-500",
          className,
        )}
        {...props}
      >
        <option value="" disabled>
          Choose your governorate
        </option>
        {current && !known && <option value={current}>{current}</option>}
        {GOVERNORATES.map((g) => (
          <option key={g.name} value={g.name} className="text-gray-900">
            {g.name === g.capital ? g.name : `${g.name} (${g.capital})`}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-gray-500"
        aria-hidden="true"
      />
    </span>
  );
}

export { GovernorateSelect };
