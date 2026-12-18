import * as z from "zod/mini";
import { describe, expect, it } from "vitest";
import "./rules";

describe("validation rules", () => {
  it("keeps zod from generating code, which the content security policy forbids", () => {
    expect(z.config().jitless).toBe(true);
  });
});
