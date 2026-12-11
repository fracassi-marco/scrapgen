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
import { displayName } from "@/domain/user/user";
import { requireUser } from "@/infrastructure/auth/session.ts";
import { useCases } from "@/infrastructure/container.ts";
import type { Translator } from "@/infrastructure/i18n/translator.ts";
import { cn } from "@/lib/utils";
import { getTranslator } from "@/infrastructure/i18n/server.ts";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("nav.dashboard") };
}

export default async function DashboardPage() {
  const user = await requireUser();
  const t = await getTranslator();
  const [scraps, creations, generations] = await Promise.all([
    useCases.listScraps({ actor: user }),
    useCases.listCreations({ actor: user }),
    useCases.listGenerations({ actor: user }),
  ]);

  const recent = generations.slice(0, 4);
  const canGenerate = scraps.length > 0 && creations.length > 0;

  const stats = [
    {
      href: "/scraps",
      label: t("nav.scraps"),
      value: scraps.length,
      hint: t("dashboard.stat.scrapsHint"),
      icon: Shirt,
    },
    {
      href: "/creations",
      label: t("nav.creations"),
      value: creations.length,
      hint: t("dashboard.stat.creationsHint"),
      icon: Ruler,
    },
    {
      href: "/generations",
      label: t("dashboard.stat.studies"),
      value: generations.length,
      hint: t("dashboard.stat.studiesHint"),
      icon: Images,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow={greeting(t, displayName(user))}
        title={t("dashboard.title")}
        description={t("dashboard.description")}
      >
        <Link
          href={canGenerate ? "/generate" : "/scraps"}
          className={cn(buttonVariants({ size: "lg" }))}
        >
          {canGenerate ? <Sparkles /> : <Plus />}
          {canGenerate ? t("dashboard.cta.generate") : t("dashboard.cta.addFirst")}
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
                {t("dashboard.recent.title")}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("dashboard.recent.description")}
              </p>
            </div>
            {generations.length > 0 ? (
              <Link
                href="/generations"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary"
              >
                {t("nav.gallery")}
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
              title={t("dashboard.empty.title")}
              description={
                canGenerate
                  ? t("dashboard.empty.descriptionReady")
                  : t("dashboard.empty.descriptionMissing")
              }
              action={
                <Link
                  href={canGenerate ? "/generate" : "/scraps"}
                  className={cn(buttonVariants())}
                >
                  <Sparkles />
                  {canGenerate
                    ? t("dashboard.empty.generate")
                    : t("dashboard.empty.start")}
                </Link>
              }
            />
          )}
        </section>

        <aside className="space-y-4">
          <Card className="overflow-hidden border-0 bg-secondary text-secondary-foreground">
            <CardHeader>
              <Badge className="w-fit bg-primary text-primary-foreground">
                {t("dashboard.quickStart.badge")}
              </Badge>
              <CardTitle className="mt-2 text-2xl text-secondary-foreground">
                {t("dashboard.quickStart.title")}
              </CardTitle>
              <CardDescription className="text-secondary-foreground/70">
                {t("dashboard.quickStart.description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  href: "/scraps",
                  label: t("dashboard.quickStart.addScraps"),
                  done: scraps.length > 0,
                },
                {
                  href: "/creations",
                  label: t("dashboard.quickStart.mapCreation"),
                  done: creations.length > 0,
                },
                {
                  href: "/generate",
                  label: t("dashboard.quickStart.generate"),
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
                {t("dashboard.how.title")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("dashboard.how.body")}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {t("dashboard.how.note")}
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  );
}

function greeting(t: Translator, name: string): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return t("dashboard.greeting.morning", { name });
  }
  return hour < 18
    ? t("dashboard.greeting.afternoon", { name })
    : t("dashboard.greeting.evening", { name });
}
