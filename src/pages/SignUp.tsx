import { Link, useNavigate } from "react-router-dom"

import { AuthLayout } from "@/components/auth/AuthLayout"
import { SignUpForm } from "@/components/auth/SignUpForm"

export function SignUp() {
  const navigate = useNavigate()

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the World Cup 2026 prediction pool"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignUpForm onSuccess={() => navigate("/", { replace: true })} />
    </AuthLayout>
  )
}
