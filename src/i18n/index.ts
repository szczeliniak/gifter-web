import { ref } from "vue";
import { prettyDate } from "../lib/gifter";
import { readItem, writeItem } from "../lib/storage";
import en from "./en.json";
import pl from "./pl.json";

export type Locale = "en" | "pl";
export type MessageKey = Exclude<keyof typeof pl, `${string}.few`>;

const messages = { en, pl } satisfies Record<Locale, Record<MessageKey, string>>;
const forms: Record<Locale, Record<string, string | undefined>> = messages;

const storageKey = "gifter.locale";

function readLocale(): Locale {
  return readItem(storageKey) === "pl" ? "pl" : "en";
}

export const locale = ref<Locale>(readLocale());

export function setLocale(nextLocale: Locale) {
  locale.value = nextLocale;
  writeItem(storageKey, nextLocale);
}

export function t(key: MessageKey, params: Record<string, string | number> = {}) {
  const message = forms[locale.value][key] ?? key;
  return message.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

type PluralKey = MessageKey extends infer Key
  ? Key extends `${infer Base}.many`
    ? Base
    : never
  : never;

export function plural(key: PluralKey, count: number) {
  const category = new Intl.PluralRules(locale.value).select(count);
  const form = category === "one" || category === "few" ? category : "many";
  return forms[locale.value][`${key}.${form}`] ?? t(`${key}.many`);
}

export function formatDate(date: string) {
  return prettyDate(date, locale.value);
}

export function useI18n() {
  return { locale, setLocale, t, plural, formatDate };
}
