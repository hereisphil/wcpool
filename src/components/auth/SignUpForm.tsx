import * as React from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  Loader2Icon,
  MailCheckIcon,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { PASSWORD_RULES, passwordSchema } from "@/lib/password"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const schema = z.object({
  displayName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(40, "Name is too long"),
  email: z.string().email("Enter a valid email"),
  password: passwordSchema,
})

type FormValues = z.infer<typeof schema>

export function SignUpForm({ onSuccess }: { onSuccess?: () => void }) {
  const { signUp } = useAuth()
  const [showPassword, setShowPassword] = React.useState(false)
  const [confirmationSent, setConfirmationSent] = React.useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
  })

  const passwordValue = useWatch({ control, name: "password" }) ?? ""

  const onSubmit = async (values: FormValues) => {
    try {
      const { needsConfirmation } = await signUp(
        values.email,
        values.password,
        values.displayName
      )
      if (needsConfirmation) {
        setConfirmationSent(true)
      } else {
        toast.success("Account created!")
        onSuccess?.()
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create account"
      )
    }
  }

  if (confirmationSent) {
    return (
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheckIcon className="size-6" />
        </div>
        <p className="text-sm text-muted-foreground">
          We sent a confirmation link to your email. Click it to activate your
          account, then log in.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-name">Display name</Label>
        <Input
          id="signup-name"
          autoComplete="nickname"
          placeholder="Lionel M."
          aria-invalid={!!errors.displayName}
          {...register("displayName")}
        />
        {errors.displayName ? (
          <p className="text-xs text-destructive">
            {errors.displayName.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="signup-password">Password</Label>
        <div className="relative">
          <Input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </Button>
        </div>

        <ul className="mt-1 grid grid-cols-2 gap-1">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(passwordValue)
            return (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-1.5 text-xs transition-colors",
                  met ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                )}
              >
                <CheckIcon
                  className={cn(
                    "size-3.5 shrink-0",
                    met ? "opacity-100" : "opacity-30"
                  )}
                />
                {rule.label}
              </li>
            )
          })}
        </ul>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <Loader2Icon className="animate-spin" /> : null}
        Create account
      </Button>
    </form>
  )
}
