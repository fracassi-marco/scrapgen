"use client";

import {
  GalleryVerticalEnd,
  LayoutDashboard,
  LogOut,
  Ruler,
  Scissors,
  Settings,
  Shirt,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { logoutAction } from "@/app/logout-action";
import { useT } from "@/components/i18n-provider";
import { displayName, type User } from "@/domain/user/user";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/dashboard", label: "nav.dashboard", icon: LayoutDashboard },
  { href: "/creations", label: "nav.creations", icon: Ruler },
  { href: "/scraps", label: "nav.scraps", icon: Shirt },
  { href: "/generate", label: "nav.generate", icon: Sparkles },
  { href: "/generations", label: "nav.gallery", icon: GalleryVerticalEnd },
  { href: "/settings", label: "nav.settings", icon: Settings },
] as const;

export function AppShell({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const t = useT();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <aside className="hidden border-r border-border/70 bg-[#f1eadc] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:px-5 lg:py-7">
        <Brand />

        <nav className="mt-10 flex flex-col gap-1.5" aria-label={t("nav.main")}>
          {navigation.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {t(item.label)}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-border/70 bg-card/60 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-secondary font-serif text-sm text-secondary-foreground">
              {displayName(user).slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{displayName(user)}</p>
              <p className="text-xs text-muted-foreground">
                {t("shell.mockStudio")}
              </p>
            </div>
          </div>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-lg px-1 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <LogOut className="size-3.5" />
              {t("shell.signOut")}
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 px-5 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <Brand compact />
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium"
              >
                <LogOut className="size-3.5" />
                {t("shell.signOut")}
              </button>
            </form>
          </div>
          <nav
            className="mt-3 flex gap-1 overflow-x-auto pb-1"
            aria-label={t("nav.main")}
          >
            {navigation.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                    active
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-card/70 text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                  {t(item.label)}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="paper-texture flex-1">
          <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  const t = useT();
  return (
    <Link href="/dashboard" className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Scissors className="size-5" />
      </span>
      <span>
        <span
          className={cn(
            "block font-serif leading-none tracking-tight",
            compact ? "text-xl" : "text-2xl",
          )}
        >
          Scrapgen
        </span>
        <span className="mt-1 hidden text-[10px] font-medium tracking-[0.24em] text-muted-foreground uppercase sm:block">
          {t("brand.tagline")}
        </span>
      </span>
    </Link>
  );
}
