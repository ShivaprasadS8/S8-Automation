import Link from "next/link";

type LogoProps = {
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  href?: string | false;
};

const sizeClasses = {
  sm: {
    icon: "h-8 w-8 rounded-lg",
    iconInner: "h-4 w-4",
    text: "text-base",
  },
  md: {
    icon: "h-10 w-10 rounded-xl",
    iconInner: "h-5 w-5",
    text: "text-lg",
  },
  lg: {
    icon: "h-12 w-12 rounded-xl",
    iconInner: "h-6 w-6",
    text: "text-xl",
  },
} as const;

export function Logo({ size = "md", showIcon = true, href = "/" }: LogoProps) {
  const classes = sizeClasses[size];

  const content = (
    <div className="flex items-center gap-3">
      {showIcon && (
        <div
          className={`${classes.icon} flex shrink-0 items-center justify-center border border-white/10 bg-gradient-to-br from-brand-accent/30 to-brand-blue/50 shadow-lg shadow-brand-accent/10`}
          aria-hidden="true"
        >
          <svg
            className={`${classes.iconInner} text-brand-light`}
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.75}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
            />
          </svg>
        </div>
      )}
      <span className={`${classes.text} font-bold tracking-tight text-white`}>
        S8<span className="text-brand-light">Automation</span>
      </span>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-light"
        aria-label="S8 Automation home"
      >
        {content}
      </Link>
    );
  }

  return content;
}