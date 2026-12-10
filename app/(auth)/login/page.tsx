import type { Metadata } from "next";
import {
  Layers3,
  LockKeyhole,
  Scissors,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/infrastructure/auth/session.ts";
import { LoginForm } from "./login-form.tsx";

export const metadata: Metadata = {
  title: "Sign in",
};

const features = [
  {
    icon: Layers3,
    title: "Catalog your scraps",
    description: "Photograph every fabric once and keep the stash searchable.",
  },
  {
    icon: Scissors,
    title: "Map pattern pieces",
    description: "Describe the body, closure or base of each small project.",
  },
  {
    icon: Sparkles,
    title: "Preview the combination",
    description: "See a finished fabric study before you cut anything.",
  },
];

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1.08fr_1fr]">
      <section className="relative hidden flex-col overflow-hidden bg-secondary p-10 text-secondary-foreground lg:flex">
        <div className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-primary/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-[#d9b98c]/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Scissors className="size-5" />
          </span>
          <div>
            <p className="font-serif text-2xl leading-none">Scrapgen</p>
            <p className="mt-1.5 text-[10px] font-medium tracking-[0.26em] text-secondary-foreground/60 uppercase">
              Fabric studies
            </p>
          </div>
        </div>

        <div className="relative mt-auto max-w-xl">
          <p className="text-xs font-semibold tracking-[0.24em] text-secondary-foreground/60 uppercase">
            Small projects, beautiful scraps
          </p>
          <h2 className="mt-4 font-serif text-5xl leading-[1.05] tracking-tight text-balance xl:text-6xl">
            From scrap to sketch, before the first cut.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-secondary-foreground/75">
            Scrapgen combines the fabrics you already have with the patterns
            you love, so you can preview a pouch, a wallet or a small backpack
            without wasting a thread.
          </p>

          <div className="mt-8 grid grid-cols-4 gap-2.5" aria-hidden="true">
            <div className="aspect-square rounded-xl bg-[#c97b57] shadow-inner" />
            <div className="aspect-square rounded-xl bg-[#d9b98c] shadow-inner" />
            <div className="aspect-square rounded-xl bg-[#7d8f6b] shadow-inner" />
            <div className="aspect-square rounded-xl bg-[#8c6a58] shadow-inner" />
            <div className="col-span-2 aspect-[2.2/1] rounded-xl bg-[#e7ddc9] shadow-inner" />
            <div className="aspect-square rounded-xl bg-[#3f5a49] shadow-inner" />
            <div className="aspect-square rounded-xl bg-[#cf9a7c] shadow-inner" />
          </div>
        </div>

        <div className="relative mt-10 space-y-4 border-t border-secondary-foreground/15 pt-7">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-secondary-foreground/60" />
                <div>
                  <p className="text-sm font-medium">{feature.title}</p>
                  <p className="text-xs leading-relaxed text-secondary-foreground/60">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="paper-texture flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/login"
            className="mb-10 inline-flex items-center gap-2.5 lg:hidden"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Scissors className="size-5" />
            </span>
            <span className="font-serif text-2xl">Scrapgen</span>
          </Link>

          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground">
            <LockKeyhole className="size-3.5" />
            Placeholder authentication
          </div>
          <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight">
            Welcome back to the studio.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Sign in to catalog fabrics, map patterns and create new fabric
            studies.
          </p>

          <LoginForm />

          <p className="mt-8 text-center text-xs text-muted-foreground">
            This MVP uses a mock account. No real user data is stored.
          </p>
        </div>
      </section>
    </main>
  );
}
