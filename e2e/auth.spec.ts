import { expect, expectConsoleError, mockApi, test, user } from "./fixtures"

test("a logged-out visitor is sent to login and back after logging in", async ({
  page,
}) => {
  await mockApi(page)
  await page.goto("/")

  await expect(page).toHaveURL(/\/login\?redirect=%2F/)
  await page.getByLabel("Email").fill(user.email)
  await page.getByLabel("Password").fill("secret")
  await page.getByRole("button", { name: "Log in" }).click()

  await expect(page).toHaveURL("/")
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
  await expect(page.getByText(user.fullname)).toBeVisible()
})

test("a refresh keeps the session", async ({ page }) => {
  await mockApi(page)
  await page.addInitScript(() =>
    localStorage.setItem("nolimit_care_token", "e2e-token")
  )
  await page.goto("/")
  await page.reload()

  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()
})

test("logout ends the session", async ({ page }) => {
  await mockApi(page)
  await page.goto("/login")
  await page.getByLabel("Email").fill(user.email)
  await page.getByLabel("Password").fill("secret")
  await page.getByRole("button", { name: "Log in" }).click()
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible()

  await page.getByRole("button", { name: "Log out" }).click()

  await expect(page).toHaveURL(/\/login/)
  await page.goto("/")
  await expect(page).toHaveURL(/\/login/)
})

test("a refused login shows the backend's message", async ({
  page,
  consoleErrors,
}) => {
  await page.route("**/auth/login", (route) =>
    route.fulfill({
      status: 401,
      json: { statusCode: 401, message: "Invalid email or password" },
    })
  )
  await page.goto("/login")
  await page.getByLabel("Email").fill(user.email)
  await page.getByLabel("Password").fill("wrong")
  await page.getByRole("button", { name: "Log in" }).click()

  await expect(page.getByRole("alert")).toHaveText("Invalid email or password")
  expectConsoleError(consoleErrors, /status of 401/)
})
