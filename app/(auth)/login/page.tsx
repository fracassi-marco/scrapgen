import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser } from "@/infrastructure/auth/session.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { LoginForm } from "./login-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("login.title") };
}

export default async function LoginPage() {
  const t = await getTranslator();
  if (await getCurrentUser()) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      badge={t("login.badge")}
      welcome={t("login.welcome")}
      intro={t("login.intro")}
    >
      <LoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("login.noAccount")}{" "}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("login.createAccount")}
        </Link>
      </p>
    </AuthShell>
  );
}
