import { ValidationError } from "../shared/errors.ts";

export const PASSWORD_MIN_LENGTH = 8;
// Upper bound that keeps hashing cost bounded against oversized inputs.
export const PASSWORD_MAX_LENGTH = 128;

const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Returns the normalized email or throws a ValidationError. */
export function validateEmail(raw: string): string {
  const email = normalizeEmail(raw);
  if (email.length > EMAIL_MAX_LENGTH || !EMAIL_PATTERN.test(email)) {
    throw new ValidationError("auth.emailInvalid", "Enter a valid email address.");
  }
  return email;
}

export function validatePassword(password: string): void {
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new ValidationError(
      "auth.passwordTooShort",
      "Password is too short.",
      { min: PASSWORD_MIN_LENGTH },
    );
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    throw new ValidationError(
      "auth.passwordTooLong",
      "Password is too long.",
      { max: PASSWORD_MAX_LENGTH },
    );
  }
}
