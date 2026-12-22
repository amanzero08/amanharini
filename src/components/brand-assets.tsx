import Image from "next/image";

export type SignatureIconName = "today" | "journal" | "tree" | "me" | "reflect" | "voice";

export function BrandHeaderLogo() {
  return (
    <span className="brand">
      <Image
        src="/assets/brand/amanharini-horizontal-dark.svg"
        alt="amanharini"
        className="brand-logo brand-logo-light"
        width={142}
        height={28}
        unoptimized
        priority
      />
      <Image
        src="/assets/brand/amanharini-horizontal-light.svg"
        alt="amanharini"
        className="brand-logo brand-logo-dark"
        width={142}
        height={28}
        unoptimized
        priority
      />
    </span>
  );
}

export function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <>
      <Image
        src="/assets/brand/amanharini-mark-transparent-dark.svg"
        alt=""
        aria-hidden="true"
        className="brand-logo-light"
        width={size}
        height={size}
        unoptimized
      />
      <Image
        src="/assets/brand/amanharini-mark-transparent-light.svg"
        alt=""
        aria-hidden="true"
        className="brand-logo-dark"
        width={size}
        height={size}
        unoptimized
      />
    </>
  );
}

export function SignatureIcon({
  name,
  active = false,
  className = "nav-icon",
}: {
  name: SignatureIconName;
  active?: boolean;
  className?: string;
}) {
  const gold = "var(--accent-light)";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {name === "today" && (
        <>
          <path d="M3.5 17C6.5 15.2 9.2 14.5 12 14.5C14.8 14.5 17.5 15.2 20.5 17" />
          <path d="M7.5 14.6A4.5 4.5 0 0 1 16.5 14.6" />
          {active && <circle cx="12" cy="6.8" r="1.85" fill={gold} stroke="none" />}
        </>
      )}
      {name === "journal" && (
        <>
          <path d="M12 6.5C10 5 7 4.5 4 5.2V18.2C7 17.5 10 18 12 19.5C14 18 17 17.5 20 18.2V5.2C17 4.5 14 5 12 6.5Z" />
          <path d="M12 6.5V19.5" />
          <path d="M16 5.2V11.2" />
          {active && <circle cx="16" cy="11.5" r="1.65" fill={gold} stroke="none" />}
        </>
      )}
      {name === "tree" && (
        <>
          <path d="M7.5 20.2C9.5 19.5 11.2 18.6 12 17C12.8 18.6 14.5 19.5 16.5 20.2" />
          <path d="M12 17.2V9.2" />
          <path d="M12 13.4C9.5 13 7.5 11.2 7 8.4C9.5 8.4 11.2 9.8 12 11.8" />
          <path d="M12 12C14.5 11.6 16.5 9.8 17 7C14.5 7 12.8 8.4 12 10.4" />
          {active && <circle cx="12" cy="5.2" r="1.85" fill={gold} stroke="none" />}
        </>
      )}
      {name === "me" && (
        <>
          <path d="M19.2 14.5A7.8 7.8 0 1 1 14.5 4.7" />
          <circle cx="12" cy="10" r="2.5" />
          <path d="M7.6 18.2C8.5 15.8 10 14.8 12 14.8C14 14.8 15.5 15.8 16.4 18.2" />
          {active && <circle cx="17.9" cy="6.6" r="1.85" fill={gold} stroke="none" />}
        </>
      )}
      {name === "reflect" && (
        <>
          <path d="M6.2 14.8C5.4 11.4 7.6 8 11 7.4" />
          <path d="M17.8 9.2C18.6 12.6 16.4 16 13 16.6" />
          {active && (
            <>
              <circle cx="12" cy="12" r="2.0" fill={gold} stroke="none" />
              <circle cx="16.5" cy="5.8" r="1.15" fill={gold} stroke="none" />
            </>
          )}
        </>
      )}
      {name === "voice" && (
        <>
          <rect x="9.5" y="4.2" width="5" height="9.2" rx="2.5" />
          <path d="M6.2 11.5A5.8 5.8 0 0 0 17.8 11.5" />
          <path d="M12 17.3V20.2" />
          <path d="M9.5 20.2H14.5" />
          {active && <circle cx="12" cy="7.4" r="1.35" fill={gold} stroke="none" />}
        </>
      )}
    </svg>
  );
}
