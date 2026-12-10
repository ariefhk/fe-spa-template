import { getRouteApi, useRouter } from "@tanstack/react-router"
import { useState, type FormEvent } from "react"
import { z } from "zod"

import { FieldError } from "@/components/common/field-error"
import { Button } from "@/components/shadcn/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card"
import { Input } from "@/components/shadcn/input"
import { Label } from "@/components/shadcn/label"
import { useLogin } from "@/features/auth/api/login.api"
import { loginInputSchema } from "@/features/auth/login.type"
import { authStorage } from "@/features/auth/utils/auth-storage"
import { safeRedirect } from "@/features/auth/utils/redirect"
import { env } from "@/env"
import { getErrorMessage } from "@/lib/error-message"
import { m } from "@/paraglide/messages"

const authRoute = getRouteApi("/_auth")

type FieldErrors = Partial<Record<"email" | "password", string>>

export function LoginForm() {
  const router = useRouter()
  const { redirect } = authRoute.useSearch()
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const loginMutation = useLogin({
    onSuccess: async ({ payload }) => {
      authStorage.setToken(payload.token)
      await router.navigate({ href: safeRedirect(redirect) })
    },
  })

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsed = loginInputSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget))
    )
    if (!parsed.success) {
      const { fieldErrors: errors } = z.flattenError(parsed.error)
      setFieldErrors({
        email: errors.email?.[0],
        password: errors.password?.[0],
      })
      return
    }
    setFieldErrors({})
    loginMutation.mutate(parsed.data)
  }

  const formError = loginMutation.error
    ? getErrorMessage(loginMutation.error).description
    : undefined
  /*
   * ─── Submit state ──────────────────────────────────────────────────────────
   *
   * Stays disabled through the redirect after a successful login.
   * ───────────────────────────────────────────────────────────────────────────
   */
  const pending = loginMutation.isPending || loginMutation.isSuccess

  return (
    <Card>
      <CardHeader>
        <CardTitle>{m.login_title()}</CardTitle>
        <CardDescription>
          {m.login_description({ appName: env.appName })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">{m.login_email()}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
            />
            <FieldError id="email-error" message={fieldErrors.email} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">{m.login_password()}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
            />
            <FieldError id="password-error" message={fieldErrors.password} />
          </div>
          <FieldError role="alert" message={formError} />
          <Button type="submit" disabled={pending}>
            {pending ? m.login_submitting() : m.login_submit()}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
