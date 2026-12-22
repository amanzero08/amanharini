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
  const state = active ? "active" : "default";
  return (
    <Image
      src={`/assets/brand/icons/amanharini-icon-${name}-${state}.svg`}
      alt=""
      aria-hidden="true"
      className={className}
      width={22}
      height={22}
      unoptimized
    />
  );
}
