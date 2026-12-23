import { computed, getCurrentScope, onScopeDispose, shallowRef } from "vue";
import type { MessageKey } from "../i18n";
import type { PageInfo, PageParams } from "../lib/gifter";
import { withFeedback } from "../services/api";
import { useAsyncResource } from "./useAsyncResource";

export const PAGE_SIZE = 50;

type Options<R, S> = {
  errorKey: MessageKey;
  source?: () => S;
  clearOnChange?: boolean;
  /** Joins the next page to the pages loaded so far. */
  merge: (loaded: R, next: R) => R;
};

type Loaded<R> = { response: R; pages: number };

/** Merges a response whose list sits under `key` and whose `page` describes the whole list. */
export function mergeList<K extends string>(key: K) {
  return <T extends Record<K, unknown[]> & { page: PageInfo }>(loaded: T, next: T): T =>
    ({ ...loaded, [key]: [...loaded[key], ...next[key]], page: next.page }) as T;
}

/**
 * Loads a list one page at a time. A reload after a write, or a retry, fetches again every page that
 * is on screen, so the list keeps its length. A new `source` starts again from the first page.
 */
export function usePagedResource<R, S = undefined>(
  fetchPage: (signal: AbortSignal, source: S, page: PageParams) => Promise<R>,
  { merge, ...options }: Options<R, S>,
) {
  let started = false;
  let loadedSource: S | undefined;
  const controller = new AbortController();
  const loadingMore = shallowRef(false);

  const resource = useAsyncResource(async (signal, source: S): Promise<Loaded<R>> => {
    // The first load runs before `resource` exists.
    const sameSource = started && loadedSource === source;
    started = true;
    loadedSource = source;
    const pages = sameSource ? (resource.data.value?.pages ?? 1) : 1;
    const responses = (await Promise.all(
      Array.from({ length: pages }, (_, index) =>
        fetchPage(signal, source, { limit: PAGE_SIZE, offset: index * PAGE_SIZE }),
      ),
    )) as R[];
    return { response: responses.reduce((loaded, next) => merge(loaded, next)), pages };
  }, options);

  async function loadMore() {
    const current = resource.data.value;
    const source = options.source?.() as S;
    if (!current || loadingMore.value || loadedSource !== source) return;
    loadingMore.value = true;
    try {
      const next = await withFeedback(
        fetchPage(controller.signal, source, {
          limit: PAGE_SIZE,
          offset: current.pages * PAGE_SIZE,
        }),
        options.errorKey,
      );
      // A reload that finished meanwhile has its own idea of the loaded pages.
      if (resource.data.value === current) {
        resource.data.value = { response: merge(current.response, next), pages: current.pages + 1 };
      }
    } catch {
      // withFeedback has reported it; the pages loaded so far stay.
    } finally {
      loadingMore.value = false;
    }
  }

  if (getCurrentScope()) onScopeDispose(() => controller.abort());

  return {
    data: computed(() => resource.data.value?.response ?? null),
    loading: resource.loading,
    failed: resource.failed,
    reload: resource.reload,
    refresh: resource.refresh,
    loadingMore,
    loadMore,
  };
}
