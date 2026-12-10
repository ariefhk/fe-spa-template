import { describe, expect, it } from "vitest"

import { envSchema } from "@/lib/env-schema"

const valid = {
  VITE_APP_NAME: "App",
  VITE_APP_ENV: "production",
  VITE_API_URL: "https://api.example.com",
  VITE_I18N_ENABLED: "true",
  VITE_SENTRY_ENABLED: "false",
  VITE_SENTRY_DSN: "",
  VITE_SENTRY_TRACES_SAMPLE_RATE: "0.1",
}

describe("envSchema", () => {
  it("parses flags and numbers from strings", () => {
    expect(envSchema.parse(valid)).toMatchObject({
      VITE_I18N_ENABLED: true,
      VITE_SENTRY_ENABLED: false,
      VITE_SENTRY_TRACES_SAMPLE_RATE: 0.1,
    })
  })

  it("rejects a missing API URL", () => {
    const { VITE_API_URL: _, ...rest } = valid
    expect(envSchema.safeParse(rest).success).toBe(false)
  })

  it("rejects a flag that isn't exactly true or false", () => {
    expect(
      envSchema.safeParse({ ...valid, VITE_I18N_ENABLED: "yes" }).success
    ).toBe(false)
  })

  it("requires a DSN when Sentry is on", () => {
    const result = envSchema.safeParse({
      ...valid,
      VITE_SENTRY_ENABLED: "true",
    })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(["VITE_SENTRY_DSN"])
  })

  it("rejects a sample rate above 1", () => {
    expect(
      envSchema.safeParse({ ...valid, VITE_SENTRY_TRACES_SAMPLE_RATE: "10" })
        .success
    ).toBe(false)
  })
})
