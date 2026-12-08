import { describe, expect, test } from "bun:test";
import { hashIP } from "../src/ip";

describe("hashIP", () => {
  test("depends on the key", async () => {
    const a = await hashIP("203.0.113.7", "key-a");
    expect(a).toBe(await hashIP("203.0.113.7", "key-a"));
    expect(a).not.toBe(await hashIP("203.0.113.7", "key-b"));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });

  test("requires a key", async () => {
    await expect(hashIP("203.0.113.7", "")).rejects.toThrow();
  });
});
