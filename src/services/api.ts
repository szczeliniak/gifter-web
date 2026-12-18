import { HttpError, HttpGifterClient, isAbortError } from "../lib/gifter";
import { useSession } from "../composables/useSession";
import { showError, showSuccess } from "../lib/toast";
import { t, type MessageKey } from "../i18n";

const { signedIn, signOut, getToken } = useSession();

export const api = new HttpGifterClient(getToken);

/** Shows a toast for the outcome of an API call. A rejected token ends the session. */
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
    // A cancelled request is not a failure the user needs to hear about.
    if (isAbortError(error)) throw error;
    if (authenticated && error instanceof HttpError && error.status === 401) {
      signOut();
      showError(t("toast.sessionExpired"));
    } else {
      showError(t(errorKey));
    }
    throw error;
  }
}
