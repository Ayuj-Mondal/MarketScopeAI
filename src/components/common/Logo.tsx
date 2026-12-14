interface LogoProps {
  collapsed?: boolean;
}

export function Logo({ collapsed = false }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary text-white shadow-sm">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 17L8.5 11.5L12.5 14.5L20 6"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 6H20V10.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="11.5" r="1.75" fill="currentColor" />
          <circle cx="12.5" cy="14.5" r="1.75" fill="currentColor" />
        </svg>
      </div>
      {!collapsed && (
        <span className="text-base font-bold tracking-tight text-text-primary whitespace-nowrap shrink-0">
          MarketScope <span className="text-accent-primary">AI</span>
        </span>
      )}
    </div>
  );
}
