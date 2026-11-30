/* Rules for account passwords of the ibchemni platform. */

/* The teacher password the early setup wrote whenever TEACHER_PASSWORD was not set. The repository is
   public, so this string can never be allowed to guard the teacher account. */
export const KNOWN_DEFAULT_PASSWORD = "change-this-password";

export const MIN_PASSWORD_LENGTH = 10;

/* A password a teacher may set: long enough, and not one of the values everyone can look up. */
export function isAcceptableTeacherPassword(password: string, email: string): true | "short" | "obvious" {
  const value = String(password || "");
  if (value.length < MIN_PASSWORD_LENGTH) return "short";
  if (value === KNOWN_DEFAULT_PASSWORD || value.toLowerCase() === String(email || "").toLowerCase().trim()) return "obvious";
  return true;
}
