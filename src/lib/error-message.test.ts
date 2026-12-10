import { describe, expect, it } from "vitest"

import { ApiError } from "@/lib/api-client"
import { getErrorMessage, isServerOrNetworkError } from "@/lib/error-message"

describe("getErrorMessage", () => {
  it("treats a missing status as a network error", () => {
    expect(getErrorMessage(new ApiError("Network Error")).kind).toBe("network")
  })

  it("hides the backend's message on a 5xx", () => {
    const message = getErrorMessage(
      new ApiError("SQLSTATE[42S02]: table users not found", 500)
    )
    expect(message.kind).toBe("server")
    expect(message.description).not.toContain("SQLSTATE")
  })

  it("shows the backend's message on a 4xx", () => {
    const message = getErrorMessage(
      new ApiError("Invalid email or password", 401)
    )
    expect(message).toMatchObject({
      kind: "client",
      description: "Invalid email or password",
    })
  })

  it("gives a generic message for anything else", () => {
    expect(getErrorMessage(new TypeError("x is undefined")).kind).toBe(
      "unknown"
    )
  })
})

describe("isServerOrNetworkError", () => {
  it.each([
    [new ApiError("down", 503), true],
    [new ApiError("offline"), true],
    [new ApiError("not found", 404), false],
    [new Error("bug"), false],
  ])("%s → %s", (error, expected) => {
    expect(isServerOrNetworkError(error)).toBe(expected)
  })
})
