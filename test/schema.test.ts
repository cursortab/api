import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { eventSchema } from "../src/schema";

function documentedEvent(): Record<string, unknown> {
  const doc = readFileSync(
    new URL("../docs/community-data-schema.md", import.meta.url),
    "utf8",
  );
  const match = doc.match(/```json\n([\s\S]*?)\n```/);
  if (!match) throw new Error("no JSON example in the schema doc");
  return JSON.parse(match[1]);
}

describe("eventSchema", () => {
  test("accepts the documented example", () => {
    expect(eventSchema.safeParse(documentedEvent()).success).toBe(true);
  });

  test("records events without frontend as from Neovim", () => {
    const { frontend: _, ...event } = documentedEvent();
    expect(eventSchema.parse(event).frontend).toBe("neovim");
  });

  test("accepts one character outside the BMP as last_char", () => {
    const event = {
      ...documentedEvent(),
      last_char: "𝑥",
      last_nonws_char: "😀",
    };
    expect(eventSchema.safeParse(event).success).toBe(true);
  });

  test("rejects two characters as last_char", () => {
    const event = { ...documentedEvent(), last_char: "ab" };
    expect(eventSchema.safeParse(event).success).toBe(false);
  });
});
