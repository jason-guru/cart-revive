import type { ComponentProps } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const tones = {
  tomato: "bg-tomato text-white hover:bg-tomato-deep focus-visible:outline-wine",
  paper: "bg-paper text-wine hover:bg-blush focus-visible:outline-paper",
};

type CtaLinkProps = ComponentProps<typeof Link> & { tone?: keyof typeof tones };

export function CtaLink({ tone = "tomato", className, ...props }: CtaLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex min-h-12 items-center justify-center rounded-lg px-6 text-base font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-3",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
