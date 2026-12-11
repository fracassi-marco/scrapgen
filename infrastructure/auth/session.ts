import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import type { User } from "../../domain/user/user.ts";
import { getAuth } from "./auth.ts";

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) {
    return null;
  }
  return { id: session.user.id, email: session.user.email };
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function signOut(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
}
