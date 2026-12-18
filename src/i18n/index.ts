import { ref } from "vue";
import { prettyDate } from "../lib/gifter";
import { readItem, writeItem } from "../lib/storage";
import en from "./en.json";
import pl from "./pl.json";

export type Locale = "en" | "pl";
/** Keys of messages shown as they are. The `.few` forms only exist in languages that distinguish them. */
export type MessageKey = Exclude<keyof typeof pl, `${string}.few`>;

const messages = { en, pl } satisfies Record<Locale, Record<MessageKey, string>>;
// Looked up by a computed key, e.g. a plural form a language may not have.
const forms: Record<Locale, Record<string, string | undefined>> = messages;

const storageKey = "gifter.locale";

function readLocale(): Locale {
  return readItem(storageKey) === "pl" ? "pl" : "en";
}

export const locale = ref<Locale>(readLocale());

export function setLocale(nextLocale: Locale) {
  locale.value = nextLocale;
  // The selected language remains active for the current page even if it cannot be stored.
  writeItem(storageKey, nextLocale);
}

export function t(key: MessageKey, params: Record<string, string | number> = {}) {
  const message = messages[locale.value][key];
  return message.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

type PluralKey = MessageKey extends infer Key
  ? Key extends `${infer Base}.many`
    ? Base
    : never
  : never;

/** Picks the message form matching the count. The count itself is not part of the result. */
export function plural(key: PluralKey, count: number) {
  const category = new Intl.PluralRules(locale.value).select(count);
  // Every language has "many"; "other" and forms a language lacks (English has no "few") use it.
  const form = category === "one" || category === "few" ? category : "many";
  return forms[locale.value][`${key}.${form}`] ?? t(`${key}.many`);
}

/** Formats an ISO date (yyyy-MM-dd) in the active language. */
export function formatDate(date: string) {
  return prettyDate(date, locale.value);
}

export function useI18n() {
  return { locale, setLocale, t, plural, formatDate };
}
