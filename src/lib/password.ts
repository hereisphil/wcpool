import { z } from "zod"

/** Live-checkable password requirements (shown on the sign-up form). */
export const PASSWORD_RULES: { label: string; test: (v: string) => boolean }[] =
  [
    { label: "At least 8 characters", test: (v) => v.length >= 8 },
    { label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
    { label: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
    {
      label: "One special character",
      test: (v) => /[^A-Za-z0-9]/.test(v),
    },
  ]

export const passwordSchema = z
  .string()
  .min(8, "Must be at least 8 characters")
  .regex(/[A-Z]/, "Add an uppercase letter")
  .regex(/[a-z]/, "Add a lowercase letter")
  .regex(/[^A-Za-z0-9]/, "Add a special character")
