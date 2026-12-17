"use client";

import Link from "next/link";
import { useRef, type ComponentProps } from "react";
import { useCardOpener } from "./CardOpener";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate" | "ref"> & { href: string };

/**
 * A real link to a project page that opens with the growing layer.
 * The card it opens is the nearest element marked `data-opens` (it can be the link itself).
 * Cmd, ctrl, shift and middle clicks never reach onNavigate, so they open normally.
 */
export function OpenLink({ href, onPointerEnter, onFocus, onTouchStart, ...rest }: Props) {
  const opener = useCardOpener();
  const ref = useRef<HTMLAnchorElement>(null);
  const warm = () => opener?.prefetch(href);
  return (
    <Link
      {...rest}
      ref={ref}
      href={href}
      onPointerEnter={(e) => {
        warm();
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
      onNavigate={(e) => {
        if (opener?.navigate(ref.current, href)) e.preventDefault();
      }}
    />
  );
}
