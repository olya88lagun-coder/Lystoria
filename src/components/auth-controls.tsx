"use client"

import { createContext, useContext, useCallback, type ReactNode, useEffect, useRef, useState } from "react"
import { useAccess } from "@/lib/access-context"

type SignInRequest = { afterSignIn?: () => void }
const SignIn = createContext<{
  request: SignInRequest | null
  show: (request: SignInRequest | null) => void
} | null>(null)

export function SignInProvider({ children }: { children: ReactNode }) {
  const [request, show] = useState<SignInRequest | null>(null)
  return <SignIn.Provider value={{ request, show }}>{children}</SignIn.Provider>
}

export function useSignIn() {
  const context = useContext(SignIn)
  if (!context) throw new Error("SignInProvider missing")
  return context
}

export function SignInButton({ children, className }: { children: ReactNode; className: string }) {
  const { show } = useSignIn()
  return <button type="button" className={className} onClick={() => show({})}>{children}</button>
}

export function AuthControls() {
  const { refresh } = useAccess()
  const { request, show } = useSignIn()
  const open = Boolean(request)
  function close() {
    show(null)
    setStep("email")
    setCode("")
    setDevCode(null)
    setError(null)
  }
  const account = useRef<HTMLDetailsElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!open || !dialog.current) return
    const current = dialog.current
    current.showModal()
    return () => current.close()
  }, [open])
  useEffect(() => {
    function outside(event: Event) {
      if (account.current?.open && event.target instanceof Node && !account.current.contains(event.target)) {
        account.current.open = false
      }
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [])
  const [step, setStep] = useState<"email" | "code">("email")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [logoutError, setLogoutError] = useState(false)
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)
  const [meReady, setMeReady] = useState(false)
  const [devCode, setDevCode] = useState<string | null>(null)

  const loadMe = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" })
      const data = (await res.json()) as { authenticated?: boolean; email?: string }
      setSessionEmail(data.authenticated ? data.email ?? null : null)
    } catch {
      setSessionEmail(null)
    } finally {
      setMeReady(true)
    }
  }, [])

  useEffect(() => {
    void loadMe()
  }, [loadMe])

  async function requestCode(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setDevCode(null)
    try {
      const res = await fetch("/api/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = (await res.json()) as { error?: string; devCode?: string }
      if (!res.ok) {
        setError(data.error ?? "Не удалось отправить код")
        return
      }
      if (data.devCode) setDevCode(data.devCode)
      setStep("code")
    } catch {
      setError("Нет связи с сервером")
    } finally {
      setBusy(false)
    }
  }

  async function verifyCode(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      })
      const data = (await res.json()) as { error?: string; email?: string }
      if (!res.ok) {
        setError(data.error ?? "Не удалось подтвердить код")
        return
      }
      setSessionEmail(data.email ?? email)
      close()
      request?.afterSignIn?.()
      await refresh()
      await loadMe()
    } catch {
      setError("Нет связи с сервером")
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    try {
      setLogoutError(false)
      const response = await fetch("/api/auth/logout", { method: "POST" })
      if (!response.ok) throw new Error("logout")
      setSessionEmail(null)
      setEmail("")
      setEmail("")
      setCode("")
      await refresh()
    } catch {
      setLogoutError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-controls">
      {!meReady ? (
        <span className="auth-link-btn auth-link-btn--pending" aria-hidden="true">
          …
        </span>
      ) : sessionEmail ? (
        <details className="account-panel" ref={account} onKeyDown={event => {
          if (event.key === "Escape") {
            event.currentTarget.open = false
            event.currentTarget.querySelector("summary")?.focus()
          }
        }}>
          <summary>Профиль</summary>
          <div className="auth-session">
          <span className="auth-email" title={sessionEmail}>
            {sessionEmail}
          </span>
          {logoutError && <p role="alert">Выйти не удалось. Повторите попытку.</p>}
          <button type="button" className="auth-link-btn" onClick={() => void logout()} disabled={busy}>
            Выйти
          </button>
          </div>
        </details>
      ) : (
        <button
          type="button"
          className="auth-link-btn"
          onClick={() => show({})}
        >
          Войти
        </button>
      )}

      {open && (
        <dialog ref={dialog} className="signin-modal" aria-labelledby="auth-modal-title"
          onCancel={event => { if (busy) event.preventDefault(); else close() }}
          onClick={event => { if (!busy && event.target === event.currentTarget) close() }}>
          <div
            className="auth-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="auth-modal-title">Вход в Листорию</h2>
            <p className="auth-modal-lead">Код придёт на почту. Пароль не нужен.</p>
            {step === "email" && (
              <form onSubmit={(e) => void requestCode(e)} className="auth-form">
                <label>
                  Email
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={busy}
                  />
                </label>
                {error && <p className="auth-error">{error}</p>}
                <div className="auth-actions">
                  <button type="button" onClick={close} disabled={busy}>
                    Отмена
                  </button>
                  <button type="submit" disabled={busy}>
                    Получить код
                  </button>
                </div>
              </form>
            )}
            {step === "code" && (
              <form onSubmit={(e) => void verifyCode(e)} className="auth-form">
                <p className="auth-hint">Код отправлен на {email}</p>
                {devCode && (
                  <p className="auth-dev-code">
                    Dev-код: <strong>{devCode}</strong>
                  </p>
                )}
                <label>
                  Код из письма
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={busy}
                  />
                </label>
                {error && <p className="auth-error">{error}</p>}
                <div className="auth-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email")
                      setCode("")
                      setError(null)
                    }}
                    disabled={busy}
                  >
                    Назад
                  </button>
                  <button type="submit" disabled={busy}>
                    Войти
                  </button>
                </div>
              </form>
            )}
          </div>
        </dialog>
      )}
    </div>
  )
}
