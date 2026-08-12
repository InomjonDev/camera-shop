import { describe, expect, it } from "vitest"
import { channelCode } from "./channels"

describe("channels", () => {
  it("derives a stable three-digit code per id", () => {
    const id = "0b2e3f4a-6b7c-8d9e-0f1a-2b3c4d5e6f70"
    const code = channelCode(id)
    expect(code).toMatch(/^CAM-\d{3}$/)
    expect(channelCode(id)).toBe(code)
  })

  it("falls back to CAM-031 for unknown ids", () => {
    expect(channelCode("")).toBe("CAM-031")
    expect(channelCode("00000000-0000-0000-0000-000000000000")).toBe("CAM-031")
  })
})