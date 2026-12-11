export type User = Readonly<{
  id: string;
  email: string;
}>;

/** A friendly name for greetings and avatars: the part before the "@". */
export function displayName(user: User): string {
  return user.email.split("@")[0] ?? user.email;
}
