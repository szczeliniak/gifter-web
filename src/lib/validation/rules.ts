import * as z from "zod/mini";
import type { MessageKey } from "../../i18n";
import { isValidDate } from "../gifter";

// What `<input type="email">` accepts, with letters of any alphabet in the domain: a browser turns
// such a domain into its ASCII form before checking it, so addresses like jan@łódź.pl are valid.
const domainLabel = String.raw`[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}])?`;
const emailPattern = new RegExp(
  String.raw`^[a-zA-Z0-9.!#$%&'*+/=?^_\x60{|}~-]+@${domainLabel}(?:\.${domainLabel})*$`,
  "u",
);

// The message of a rule is an i18n key, translated where it is shown so it follows the language.
const message = (key: MessageKey) => ({ error: key, abort: true });

/** A field that has to be filled in, taken as typed, such as the current password. */
export const required = (key: MessageKey = "validation.required") =>
  z.string(message(key)).check(z.minLength(1, message(key)));

/** A required text without the surrounding spaces, so spaces alone do not count. */
export const requiredText = (maxLength: number, key: MessageKey = "validation.required") =>
  z
    .string(message(key))
    .check(
      z.trim(),
      z.minLength(1, message(key)),
      z.maxLength(maxLength, message("validation.tooLong")),
    );

/** A text that may be left empty, without the surrounding spaces. */
export const optionalText = (maxLength: number) =>
  z.string().check(z.trim(), z.maxLength(maxLength, message("validation.tooLong")));

/** An email address, without the surrounding spaces. */
export const email = () =>
  z
    .string(message("validation.required"))
    .check(
      z.trim(),
      z.minLength(1, message("validation.required")),
      z.regex(emailPattern, message("validation.email")),
    );

/** A day from today up to the latest one a handover may be planned on. */
export const handoverDate = (today: () => string) =>
  z
    .string(message("validation.dateRange"))
    .check(z.refine((date) => isValidDate(date, today()), message("validation.dateRange")));

/** A password being chosen, held to the length the backend requires. */
export const newPassword = () =>
  required().check(z.minLength(8, message("validation.passwordTooShort")));
