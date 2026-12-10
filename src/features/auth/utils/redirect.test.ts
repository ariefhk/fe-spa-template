import { describe, expect, it } from "vitest"

import { authSearchSchema, safeRedirect } from "@/features/auth/utils/redirect"

describe("safeRedirect", () => {
  it("keeps paths inside the app", () => {
    expect(safeRedirect("/settings?tab=profile")).toBe("/settings?tab=profile")
  })

  it.each([
    ["missing", undefined],
    ["absolute URL", "https://evil.example"],
    ["protocol-relative URL", "//evil.example"],
    ["relative path", "settings"],
    ["javascript URL", "javascript:alert(1)"],
  ])("falls back to / for a %s", (_, redirect) => {
    expect(safeRedirect(redirect)).toBe("/")
  })
})

describe("authSearchSchema", () => {
  it("drops a redirect that isn't a string instead of failing", () => {
    expect(authSearchSchema.parse({ redirect: 42 })).toEqual({
      redirect: undefined,
    })
  })
})
