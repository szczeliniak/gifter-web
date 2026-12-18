import * as z from "zod/mini";
import type { MessageKey } from "../../i18n";
import { isValidDate } from "../gifter";

// The content security policy forbids the `new Function` that zod would otherwise try.
z.config({ jitless: true });

// What `<input type="email">` accepts, with letters of any alphabet in the domain: a browser turns
// such a domain into its ASCII form before checking it, so addresses like jan@łódź.pl are valid.
const domainLabel = String.raw`[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{M}\p{N}])?`;
const emailPattern = new RegExp(
  String.raw`^[a-zA-Z0-9.!#$%&'*+/=?^_\x60{|}~-]+@${domainLabel}(?:\.${domainLabel})*$`,
  "u",
);

// The message of a rule is an i18n key, translated where it is shown so it follows the language.
const message = (key: MessageKey) => ({ error: key, abort: true });

/** Taken as typed, without trimming, e.g. a password. */
export const required = (key: MessageKey = "validation.required") =>
  z.string(message(key)).check(z.minLength(1, message(key)));

export const requiredText = (maxLength: number, key: MessageKey = "validation.required") =>
  z
    .string(message(key))
    .check(
      z.trim(),
      z.minLength(1, message(key)),
      z.maxLength(maxLength, message("validation.tooLong")),
    );

export const optionalText = (maxLength: number) =>
  z.string().check(z.trim(), z.maxLength(maxLength, message("validation.tooLong")));

export const email = () =>
  z
    .string(message("validation.required"))
    .check(
      z.trim(),
      z.minLength(1, message("validation.required")),
      z.regex(emailPattern, message("validation.email")),
    );

export const handoverDate = (today: () => string) =>
  z
    .string(message("validation.dateRange"))
    .check(z.refine((date) => isValidDate(date, today()), message("validation.dateRange")));

/** The backend requires the same minimum length. */
export const newPassword = () =>
  required().check(z.minLength(8, message("validation.passwordTooShort")));
