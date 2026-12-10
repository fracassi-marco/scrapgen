import {
  ArrowRight,
  CircleDashed,
  Images,
  Plus,
  Ruler,
  Shirt,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { GenerationCard } from "@/components/generation-card";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await requireUser();
  const [fabrics, patterns, generations] = await Promise.all([
    useCases.listFabrics({ actor: user }),
    useCases.listPatterns({ actor: user }),
    useCases.listGenerations({ actor: user }),
  ]);

  const recent = generations.slice(0, 4);
  const canGenerate = fabrics.length > 0 && patterns.length > 0;

  const stats = [
    {
      href: "/fabrics",
      label: "Fabrics",
      value: fabrics.length,
      hint: "in your stash",
      icon: Shirt,
    },
    {
      href: "/patterns",
      label: "Patterns",
      value: patterns.length,
      hint: "small projects",
      icon: Ruler,
    },
    {
      href: "/generations",
      label: "Studies",
      value: generations.length,
      hint: "fabric previews",
      icon: Images,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={greeting(user.username)}
        title="Your fabric playground"
        description="Catalog what you have, describe what you make, and preview the combination before cutting into a single scrap."
      >
        <Link
          href={canGenerate ? "/generate" : "/fabrics"}
          className={cn(buttonVariants({ size: "lg" }))}
        >
          {canGenerate ? <Sparkles /> : <Plus />}
          {canGenerate ? "New fabric study" : "Add your first fabric"}
        </Link>
      </PageHeader>

      <section className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.href}
              href={stat.href}
              className="group rounded-2xl border border-border/80 bg-card/80 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-serif text-4xl leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {stat.hint}
                  </p>
                </div>
                <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-foreground">
                  <Icon className="size-4" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(280px,1fr)]">
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl tracking-tight">
                Recent studies
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your latest pattern and fabric combinations.
              </p>
            </div>
            {generations.length > 0 ? (
              <Link
                href="/generations"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
              >
                Gallery
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : null}
          </div>

          {recent.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recent.map((generation, index) => (
                <GenerationCard
                  key={generation.id}
                  generation={generation}
                  priority={index === 0}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CircleDashed}
              title="No fabric studies yet"
              description={
                canGenerate
                  ? "Pick a pattern, assign a fabric to each piece, and generate your first preview."
                  : "Add at least one fabric and one pattern to generate your first preview."
              }
              action={
                <Link
                  href={canGenerate ? "/generate" : "/fabrics"}
                  className={cn(buttonVariants())}
                >
                  <Sparkles />
                  {canGenerate ? "Generate a study" : "Start with fabrics"}
                </Link>
              }
            />
          )}
        </section>

        <aside className="space-y-4">
          <Card className="overflow-hidden border-0 bg-secondary text-secondary-foreground">
            <CardHeader>
              <Badge className="w-fit bg-primary text-primary-foreground">
                Quick start
              </Badge>
              <CardTitle className="mt-2 text-2xl text-secondary-foreground">
                Three steps to a study.
              </CardTitle>
              <CardDescription className="text-secondary-foreground/70">
                Everything stays in your mock studio.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  href: "/fabrics",
                  label: "Add fabrics",
                  done: fabrics.length > 0,
                },
                {
                  href: "/patterns",
                  label: "Map a pattern",
                  done: patterns.length > 0,
                },
                {
                  href: "/generate",
                  label: "Generate a preview",
                  done: generations.length > 0,
                },
              ].map((step, index) => (
                <Link
                  key={step.href}
                  href={step.href}
                  className="flex items-center gap-3 rounded-xl bg-secondary-foreground/5 px-3 py-2.5 transition-colors hover:bg-secondary-foreground/10"
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                      step.done
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary-foreground/10 text-secondary-foreground/70",
                    )}
                  >
                    {step.done ? "✓" : index + 1}
                  </span>
                  <span className="text-sm font-medium">{step.label}</span>
                  <ArrowRight className="ml-auto size-3.5 opacity-50" />
                </Link>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-card/70">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Ruler className="size-4 text-primary" />
                How previews work
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each pattern is split into components — body, closure, base. You
                choose a fabric for every piece and Scrapgen composes a fabric
                study on top of the pattern photo.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Areas can be fine-tuned when you create a pattern, so the preview
                follows the actual pieces.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

function greeting(username: string): string {
  const hour = new Date().getHours();
  const part =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return `${part}, ${username}`;
}
