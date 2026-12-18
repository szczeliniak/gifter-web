import { getCurrentScope, onScopeDispose, shallowRef, watch } from "vue";
import type { MessageKey } from "../i18n";
import { withFeedback } from "../services/api";

type Options<S> = {
  errorKey: MessageKey;
  source?: () => S;
  clearOnChange?: boolean;
};

export function useAsyncResource<T, S = undefined>(
  loader: (signal: AbortSignal, source: S) => Promise<T>,
  { errorKey, source, clearOnChange = false }: Options<S>,
) {
  const data = shallowRef<T | null>(null);
  const loading = shallowRef(true);
  const failed = shallowRef(false);
  let controller: AbortController | undefined;
  let disposed = false;

  async function load({ clear = false, background = false } = {}) {
    // A write may finish, and ask for new data, after the page is gone.
    if (disposed) return;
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

  function refresh() {
    return load({ background: true });
  }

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
