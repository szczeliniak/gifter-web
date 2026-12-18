import { watchEffect } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "../i18n";

/** Keeps the page language, title and description in step with the active language. */
export function useDocumentMeta() {
  const { locale, t } = useI18n();
  const route = useRoute();

  watchEffect(() => {
    document.documentElement.lang = locale.value;
    const { title } = route.meta;
    document.title = title ? `${t(title)} — Gifter` : t("app.title");
    document
      .querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.setAttribute("content", t("app.metaDescription"));
  });
}
