import { addMonths, format, parseISO } from "date-fns";

/** The whole app counts days in one time zone, the same one the backend uses. */
const timeZone = "Europe/Warsaw";
// The Canadian English format of a date is yyyy-MM-dd.
const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function appToday() {
  return dayFormat.format(new Date());
}

export function maxDate(today: string) {
  return format(addMonths(parseISO(today), 6), "yyyy-MM-dd");
}
export function isValidDate(date: string, today: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(parseISO(date).getTime()) &&
    date >= today &&
    date <= maxDate(today)
  );
}
const formatters = new Map<string, Intl.DateTimeFormat>();

export function prettyDate(date: string, locale = "en") {
  let formatter = formatters.get(locale);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    formatters.set(locale, formatter);
  }
  return formatter.format(parseISO(date));
}
