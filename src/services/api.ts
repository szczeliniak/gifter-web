import { HttpError, HttpGifterClient, isAbortError } from "../lib/gifter";
import { useSession } from "../composables/useSession";
import { showError, showSuccess } from "../lib/toast";
import { t, type MessageKey } from "../i18n";

const { signedIn, signOut, expireSession, getToken } = useSession();

export const api = new HttpGifterClient(getToken);

/**
 * Ends the login on the server, then locally. The request leaves with the token before it is
 * dropped. When it fails, the server login lapses with its 30 days, so the user is signed out anyway.
 */
export function signOutAndRevoke() {
  api.logout().catch(() => {});
  signOut();
}

/** The wait of a `Retry-After` header, rounded up to the unit the user reads: seconds, minutes or hours. */
function formatWait(seconds: number) {
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.ceil(seconds / 60)} min`;
  return `${Math.ceil(seconds / 3600)} h`;
}

/** What to tell the user about a refusal that is the same for every operation, or null. */
function overloadMessage(error: unknown) {
  if (!(error instanceof HttpError)) return null;
  const { status, retryAfter } = error;
  if (status === 429) {
    return retryAfter === undefined
      ? t("toast.tooManyRequests")
      : t("toast.tooManyRequestsWait", { wait: formatWait(retryAfter) });
  }
  if (status === 503) {
    return retryAfter === undefined
      ? t("toast.serviceUnavailable")
      : t("toast.serviceUnavailableWait", { wait: formatWait(retryAfter) });
  }
  return null;
}

export async function withFeedback<T>(
  request: Promise<T>,
  errorKey: MessageKey,
  successKey?: MessageKey,
): Promise<T> {
  // Read before awaiting: parallel requests must all report the expired session.
  const authenticated = signedIn.value;
  try {
    const result = await request;
    if (successKey) showSuccess(t(successKey));
    return result;
  } catch (error) {
    if (isAbortError(error)) throw error;
    if (authenticated && error instanceof HttpError && error.status === 401) {
      expireSession();
      showError(t("toast.sessionExpired"));
    } else {
      showError(overloadMessage(error) ?? t(errorKey));
    }
    throw error;
  }
}
