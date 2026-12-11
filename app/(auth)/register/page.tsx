import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser } from "@/infrastructure/auth/session.ts";
import { getTranslator } from "@/infrastructure/i18n/server.ts";
import { RegisterForm } from "./register-form.tsx";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("register.title") };
}

export default async function RegisterPage() {
  const t = await getTranslator();
  if (await getCurrentUser()) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      badge={t("register.badge")}
      welcome={t("register.welcome")}
      intro={t("register.intro")}
    >
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("register.haveAccount")}{" "}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t("register.signIn")}
        </Link>
      </p>
    </AuthShell>
  );
}
