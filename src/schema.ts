import { z } from "zod";

const outcomeEnum = z.enum([
  "accepted",
  "typed_through",
  "rejected",
  "typed_over",
  "ignored",
  "discarded",
]);
const completionSourceEnum = z.enum(["typing", "idle"]);
const treesitterScopeEnum = z.enum([
  "function",
  "class",
  "top_level",
  "string",
  "comment",
  "unknown",
]);
const actionEnum = z.enum(["IC", "IS", "DC", "DS", "CM"]);

// At most one Unicode code point. String length counts UTF-16 code units, so
// a character outside the BMP has length 2.
const singleChar = z
  .string()
  .refine((s) => [...s].length <= 1, "must be at most one character");

export const eventSchema = z.object({
  device_id: z.string().uuid(),
  outcome: outcomeEnum,
  // Servers that predate the field only ran in Neovim.
  frontend: z.string().max(30).default("neovim"),

  // File context
  file_ext: z.string().max(20),
  language: z.string().max(30),

  // Cursor context
  prefix_length: z.int().nonnegative(),
  trimmed_prefix_length: z.int().nonnegative(),
  line_count: z.int().positive(),
  relative_position: z.number().min(0).max(1),
  after_cursor_ws: z.boolean(),
  last_char: singleChar,
  last_nonws_char: singleChar,
  indentation_level: z.int().nonnegative(),

  // Completion properties
  completion_lines: z.int().nonnegative(),
  completion_additions: z.int().nonnegative(),
  completion_deletions: z.int().nonnegative(),
  completion_source: completionSourceEnum,
  manually_triggered: z.boolean(),
  provider: z.string().max(30),

  // Staging & cursor prediction
  stage_index: z.int().nonnegative(),
  cursor_target_distance: z.int().nonnegative(),
  is_prefetched: z.boolean(),

  // Timing
  display_duration_ms: z.int().nonnegative(),
  time_since_last_edit_ms: z.int().nonnegative(),
  typing_speed: z.number().nonnegative(),

  // Session context
  recent_actions: z.array(actionEnum).max(5),
  has_diagnostics: z.boolean(),
  treesitter_scope: treesitterScopeEnum,
  edit_count: z.int().nonnegative(),
  predicted_edit_ratio: z.number().min(0).max(1),
  completions_since_accept: z.int().nonnegative(),
});

export type Event = z.output<typeof eventSchema>;
