import { Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { RequireAuth } from "@/components/auth/RequireAuth"
import { Login } from "@/pages/Login"
import { SignUp } from "@/pages/SignUp"
import { ForgotPassword } from "@/pages/ForgotPassword"
import { ResetPassword } from "@/pages/ResetPassword"
import { Schedule } from "@/pages/Schedule"
import { Predictions } from "@/pages/Predictions"
import { Leaderboard } from "@/pages/Leaderboard"
import { News } from "@/pages/News"
import { Profile } from "@/pages/Profile"
import { NotFound } from "@/pages/NotFound"

export function App() {
  return (
    <Routes>
      {/* Standalone auth pages (direct links / email flows) */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Public — browsable without an account */}
      <Route
        path="/"
        element={
          <AppShell>
            <Schedule />
          </AppShell>
        }
      />
      <Route
        path="/news"
        element={
          <AppShell>
            <News />
          </AppShell>
        }
      />

      {/* Gated — prompt to sign in instead of redirecting */}
      <Route
        path="/predictions"
        element={
          <AppShell>
            <RequireAuth
              title="Sign in to see your picks"
              description="Log in to track every prediction you've made and how it scored."
            >
              <Predictions />
            </RequireAuth>
          </AppShell>
        }
      />
      <Route
        path="/leaderboard"
        element={
          <AppShell>
            <RequireAuth
              title="Sign in to view the leaderboard"
              description="Log in to see how you rank globally and against your friends."
            >
              <Leaderboard />
            </RequireAuth>
          </AppShell>
        }
      />
      <Route
        path="/profile"
        element={
          <AppShell>
            <RequireAuth
              title="Sign in to view your profile"
              description="Log in to manage your account, favorite teams, and stats."
            >
              <Profile />
            </RequireAuth>
          </AppShell>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
