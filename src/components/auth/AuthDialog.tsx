/* eslint-disable react-refresh/only-export-components */
import * as React from "react"
import { useNavigate } from "react-router-dom"

import { LoginForm } from "@/components/auth/LoginForm"
import { SignUpForm } from "@/components/auth/SignUpForm"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type AuthView = "login" | "signup"

type AuthDialogContextValue = {
  open: (view?: AuthView) => void
  close: () => void
}

const AuthDialogContext = React.createContext<AuthDialogContextValue | undefined>(
  undefined
)

export function AuthDialogProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [view, setView] = React.useState<AuthView>("login")
  const navigate = useNavigate()

  const open = React.useCallback((nextView: AuthView = "login") => {
    setView(nextView)
    setIsOpen(true)
  }, [])

  const close = React.useCallback(() => setIsOpen(false), [])

  const value = React.useMemo(() => ({ open, close }), [open, close])

  return (
    <AuthDialogContext.Provider value={value}>
      {children}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <span aria-hidden>⚽</span>
              {view === "login" ? "Welcome back" : "Join the pool"}
            </DialogTitle>
            <DialogDescription>
              {view === "login"
                ? "Log in to make predictions and climb the leaderboard."
                : "Create an account to start predicting World Cup 2026 matches."}
            </DialogDescription>
          </DialogHeader>

          <Tabs
            value={view}
            onValueChange={(v) => setView(v as AuthView)}
            className="gap-5"
          >
            <TabsList className="w-full">
              <TabsTrigger value="login">Log in</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <LoginForm
                onSuccess={close}
                onForgot={() => {
                  close()
                  navigate("/forgot-password")
                }}
              />
            </TabsContent>
            <TabsContent value="signup">
              <SignUpForm onSuccess={close} />
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </AuthDialogContext.Provider>
  )
}

export function useAuthDialog() {
  const context = React.useContext(AuthDialogContext)
  if (context === undefined) {
    throw new Error("useAuthDialog must be used within an AuthDialogProvider")
  }
  return context
}
