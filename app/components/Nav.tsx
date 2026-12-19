"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const LINKS = [
  { href: "/", label: "Radar" },
  { href: "/forex", label: "Forex" },
  { href: "/forex/carteira", label: "Carteira" },
  { href: "/cripto", label: "Cripto" },
  { href: "/alertas", label: "Alertas" },
  { href: "/videos", label: "Vídeos" },
  { href: "/fluxo", label: "Fluxo" },
  { href: "/correlacoes", label: "Correlações" },
  { href: "/acoes", label: "Ações" },
  { href: "/fiis", label: "FIIs" },
  { href: "/renda-fixa", label: "Renda Fixa" },
  { href: "/semana", label: "Semana" },
  { href: "/track-record", label: "Track Record" },
];

export function Nav() {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <nav className="sticky top-0 z-30 w-full border-b border-border bg-panel-alt">
      <div className="mx-auto flex max-w-7xl items-center overflow-x-auto px-4 [scrollbar-width:none]">
        <span className="mr-3 shrink-0 text-sm font-bold tracking-wide text-gold">RADAR MACRO</span>
        {LINKS.map((l) => {
          const active = pathname === l.href;
          return (
            <Link
              key={l.href}
              ref={active ? activeRef : undefined}
              href={l.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors ${
                active ? "border-gold text-gold-bright" : "border-transparent text-text-muted hover:text-text"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
