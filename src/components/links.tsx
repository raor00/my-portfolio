import Link from "next/link";

type AnchorProps = Omit<React.ComponentPropsWithoutRef<"a">, "href"> & { href: string };

/** Internal paths navigate client side; other origins open a new tab; mailto stays a plain anchor. */
export function SmartLink({ href, children, ...props }: AnchorProps) {
  if (href.startsWith("/") && !href.endsWith(".txt")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  const external = href.startsWith("http");
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}>
      {children}
    </a>
  );
}

export function ButtonLink({ className = "", ...props }: AnchorProps) {
  return <SmartLink className={`btn ${className}`} {...props} />;
}

export function TextLink({ className = "", ...props }: AnchorProps) {
  return <SmartLink className={`text-link ${className}`} {...props} />;
}
