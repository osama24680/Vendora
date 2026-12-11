import { cn } from "@/lib/utils";

interface ILogoProps {
  className?: string;
  /** "dark" = ink text (light backgrounds), "light" = white text (dark backgrounds) */
  tone?: "dark" | "light";
  /** Hide the word and keep only the mark */
  markOnly?: boolean;
}

// The Vendora mark: a shopping bag whose front is a bold "V".
// Drawn inline (not an <img>) so it can follow the theme and animate on hover.
export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 40 40"
    aria-hidden="true"
    className={cn("shrink-0", className)}
  >
    <rect width="40" height="40" rx="12" className="fill-gray-900" />
    {/* bag handle */}
    <path
      d="M15 14v-2.5a5 5 0 0 1 10 0V14"
      fill="none"
      stroke="#dfad7d"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* the "V" */}
    <path
      d="M11.5 16.5h5.2L20 25.2l3.3-8.7h5.2L22.4 30a2.6 2.6 0 0 1-4.8 0Z"
      fill="#b97753"
    />
  </svg>
);

const Logo = ({ className, tone = "dark", markOnly }: ILogoProps) => (
  <span
    className={cn(
      "group/logo inline-flex items-center gap-2.5 font-heading",
      className,
    )}
  >
    <LogoMark className="size-9 transition-transform duration-500 motion-safe:group-hover/logo:-rotate-8 motion-safe:group-hover/logo:scale-105" />
    {!markOnly && (
      <span
        className={cn(
          "text-2xl leading-none font-extrabold tracking-tight",
          tone === "dark" ? "text-gray-900" : "text-white",
        )}
      >
        vendora
        <span className="text-primary-500">.</span>
      </span>
    )}
  </span>
);

export default Logo;
