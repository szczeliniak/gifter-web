import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import VerifyEmailView from "./VerifyEmailView.vue";

const mocks = vi.hoisted(() => ({
  query: {} as Record<string, string>,
  verifyEmail: vi.fn().mockResolvedValue(undefined),
  withFeedback: vi.fn(<T>(request: Promise<T>) => request),
}));
vi.mock("vue-router", async (original) => ({
  ...(await original<typeof import("vue-router")>()),
  useRoute: () => ({ query: mocks.query }),
}));
vi.mock("../services/api", () => ({
  api: { verifyEmail: mocks.verifyEmail },
  withFeedback: mocks.withFeedback,
}));

async function open(query: Record<string, string>) {
  mocks.query = query;
  const view = mount(VerifyEmailView, { global: { stubs: { RouterLink: true } } });
  await flushPromises();
  return view;
}

beforeEach(() => vi.clearAllMocks());

describe("VerifyEmailView", () => {
  it("verifies the token from the address", async () => {
    const view = await open({ token: "abc" });

    expect(mocks.verifyEmail).toHaveBeenCalledExactlyOnceWith("abc", expect.any(AbortSignal));
    expect(view.get("h1").text()).toBe("Email verified.");
  });

  it("asks nothing of the backend without a token", async () => {
    const view = await open({});

    expect(mocks.verifyEmail).not.toHaveBeenCalled();
    expect(view.get("h1").text()).toBe("This link does not work.");
  });

  it("offers a retry when the verification fails", async () => {
    mocks.verifyEmail.mockRejectedValueOnce(new Error("offline"));
    const view = await open({ token: "abc" });
    expect(view.find("h1").exists()).toBe(false);
    expect(mocks.withFeedback).toHaveBeenCalledExactlyOnceWith(
      expect.any(Promise),
      "toast.verifyError",
    );

    await view.get("button").trigger("click");
    await flushPromises();

    expect(mocks.verifyEmail).toHaveBeenCalledTimes(2);
    expect(view.get("h1").text()).toBe("Email verified.");
  });

  it.each([400, 404, 410])("calls the link broken when the backend answers %i", async (status) => {
    mocks.verifyEmail.mockRejectedValue(new HttpError(status));

    const view = await open({ token: "old" });

    expect(view.get("h1").text()).toBe("This link does not work.");
    expect(view.find("button").exists()).toBe(false);
    expect(mocks.verifyEmail).toHaveBeenCalledExactlyOnceWith("old", expect.any(AbortSignal));
  });
});
