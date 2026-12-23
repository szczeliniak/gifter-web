import type { PageInfo } from "./types";

/** The `page` of a response that holds the whole list. */
export const pageOf = (items: readonly unknown[]): PageInfo => ({
  total: items.length,
  limit: 50,
  offset: 0,
});
