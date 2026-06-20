import * as React from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { useAuth } from "@/hooks/useAuth"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { LoginForm } from "@/components/auth/LoginForm"

export function Login() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from =
    (location.state as { from?: { pathname?: string } })?.from?.pathname ?? "/"

  React.useEffect(() => {
    if (session) navigate(from, { replace: true })
  }, [session, navigate, from])

  return (
    <AuthLayout
      title="WC Pool 2026"
      subtitle="Predict every match. Climb the leaderboard."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-primary hover:underline"
          >
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm
        onSuccess={() => navigate(from, { replace: true })}
        onForgot={() => navigate("/forgot-password")}
      />
    </AuthLayout>
  )
}
