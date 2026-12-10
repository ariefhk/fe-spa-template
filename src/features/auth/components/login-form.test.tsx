import { QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { LoginForm } from "@/features/auth/components/login-form"
import { authStorage } from "@/features/auth/utils/auth-storage"
import { authSearchSchema } from "@/features/auth/utils/redirect"
import { ApiError, request } from "@/lib/api-client"
import { createQueryClient } from "@/lib/react-query"

/*
 * ─── API mock ────────────────────────────────────────────────────────────────
 *
 * Only request() is replaced; ApiError stays real so getErrorMessage sees
 * the same errors as in the app.
 * ─────────────────────────────────────────────────────────────────────────────
 */
vi.mock("@/lib/api-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/api-client")>()),
  request: vi.fn(),
}))
const requestMock = vi.mocked(request)

/*
 * ─── Test router ─────────────────────────────────────────────────────────────
 *
 * The smallest route tree LoginForm needs: an /_auth layout (it reads
 * ?redirect= from there) with /login, and a page to land on afterwards.
 * ─────────────────────────────────────────────────────────────────────────────
 */
function renderLoginForm(url = "/login") {
  const rootRoute = createRootRoute()
  const authRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: "_auth",
    validateSearch: authSearchSchema,
  })
  const loginRoute = createRoute({
    getParentRoute: () => authRoute,
    path: "/login",
    component: LoginForm,
  })
  const landingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "$",
    component: () => <h1>Landed</h1>,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([
      authRoute.addChildren([loginRoute]),
      landingRoute,
    ]),
    history: createMemoryHistory({ initialEntries: [url] }),
  })

  render(
    <QueryClientProvider client={createQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return { router, user: userEvent.setup() }
}

describe("LoginForm", () => {
  beforeEach(() => {
    requestMock.mockReset()
  })

  it("shows field errors and doesn't call the API on invalid input", async () => {
    const { user } = renderLoginForm()

    await user.click(await screen.findByRole("button", { name: "Log in" }))

    expect(await screen.findByText("Invalid email address")).toBeVisible()
    expect(
      screen.getByText("Password must be at least 4 characters")
    ).toBeVisible()
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true"
    )
    expect(requestMock).not.toHaveBeenCalled()
  })

  it("stores the token and goes to the redirect target", async () => {
    requestMock.mockResolvedValue({
      statusCode: 200,
      payload: { token: "token-123" },
    })
    const { user, router } = renderLoginForm("/login?redirect=/reports")

    await user.type(await screen.findByLabelText("Email"), "a@b.co")
    await user.type(screen.getByLabelText("Password"), "secret")
    await user.click(screen.getByRole("button", { name: "Log in" }))

    expect(await screen.findByText("Landed")).toBeVisible()
    expect(router.state.location.pathname).toBe("/reports")
    expect(authStorage.getToken()).toBe("token-123")
    expect(requestMock).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/auth/login",
        data: { email: "a@b.co", password: "secret" },
      })
    )
  })

  it("ignores a redirect to another site", async () => {
    requestMock.mockResolvedValue({ statusCode: 200, payload: { token: "t" } })
    const { user, router } = renderLoginForm(
      "/login?redirect=https://evil.example"
    )

    await user.type(await screen.findByLabelText("Email"), "a@b.co")
    await user.type(screen.getByLabelText("Password"), "secret")
    await user.click(screen.getByRole("button", { name: "Log in" }))

    await waitFor(() => expect(router.state.location.pathname).toBe("/"))
  })

  it("shows the backend's message when login is refused", async () => {
    requestMock.mockRejectedValue(
      new ApiError("Invalid email or password", 401)
    )
    const { user } = renderLoginForm()

    await user.type(await screen.findByLabelText("Email"), "a@b.co")
    await user.type(screen.getByLabelText("Password"), "wrong")
    await user.click(screen.getByRole("button", { name: "Log in" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password"
    )
    expect(authStorage.getToken()).toBeNull()
  })
})
