"use server";

import { redirect } from "next/navigation";

import { clearSessionCookie } from "@/infrastructure/auth/session.ts";

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
