"use server";

import { redirect } from "next/navigation";

import { signOut } from "@/infrastructure/auth/session.ts";

export async function logoutAction(): Promise<void> {
  await signOut();
  redirect("/login");
}
