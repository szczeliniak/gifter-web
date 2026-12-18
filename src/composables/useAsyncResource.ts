import { getCurrentScope, onScopeDispose, shallowRef, watch } from "vue";
import type { MessageKey } from "../i18n";
import { withFeedback } from "../services/api";

type Options<S> = {
  /** Reports a failed load in a toast. */
  errorKey: MessageKey;
  /** Reactive value the request depends on. A change loads again. */
  source?: () => S;
  /** Drops the loaded data when the source changes, so it is never shown for another source. */
  clearOnChange?: boolean;
};

/** Requests the data right away and, when a source is given, again each time it changes. */
export function useAsyncResource<T, S = undefined>(
  loader: (signal: AbortSignal, source: S) => Promise<T>,
  { errorKey, source, clearOnChange = false }: Options<S>,
) {
  const data = shallowRef<T | null>(null);
  const loading = shallowRef(true);
  const failed = shallowRef(false);
  let controller: AbortController | undefined;
  let disposed = false;

  /** A newer load cancels the request of the previous one, whose outcome is then ignored. */
  async function load({ clear = false, background = false } = {}) {
    // A write may finish, and ask for new data, after the page is gone.
    if (disposed) return;
    // Only data already on screen can stay there while the request runs.
    const quiet = background && !loading.value && !failed.value;
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    if (clear) data.value = null;
    loading.value = !quiet;
    failed.value = false;

    try {
      const request = loader(signal, source?.() as S);
      const result = await withFeedback(request, errorKey);
      if (!signal.aborted) data.value = result;
    } catch {
      if (!signal.aborted) failed.value = !quiet;
    } finally {
      if (!signal.aborted) loading.value = false;
    }
  }

  function reload() {
    return load();
  }

  /** Reloads behind the data on screen, which stays there also when the request fails. */
  function refresh() {
    return load({ background: true });
  }

  // Leaving the page cancels a request that is still running and prevents new ones.
  if (getCurrentScope()) {
    onScopeDispose(() => {
      disposed = true;
      controller?.abort();
    });
  }

  if (source) watch(source, () => void load({ clear: clearOnChange }));
  void load();

  return { data, loading, failed, reload, refresh };
}
