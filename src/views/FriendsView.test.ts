import { flushPromises, mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "../lib/gifter";
import { flushValidation } from "../lib/validation/testing";
import FriendsView from "./FriendsView.vue";
import FriendRow from "../components/FriendRow.vue";
import { pageOf } from "../lib/gifter/testing";

const api = vi.hoisted(() => ({
  getFriends: vi.fn(),
  getFriendRequests: vi.fn(),
  createFriendRequest: vi.fn(),
  acceptFriendRequest: vi.fn(),
  deleteFriendRequest: vi.fn(),
  resendFriendRequest: vi.fn(),
  removeFriend: vi.fn(),
}));
const toast = vi.hoisted(() => ({ showSuccess: vi.fn(), showError: vi.fn() }));
vi.mock("../lib/toast", async (original) => ({
  ...(await original<typeof import("../lib/toast")>()),
  ...toast,
}));
vi.mock("../services/api", () => ({
  api,
  withFeedback: <T>(request: Promise<T>) => request,
}));

const user = {
  id: "u1",
  name: "Mia Stone",
  email: "mia.stone@example.com",
  color: "SAGE",
  bio: "",
};
const incoming = { id: "r1", user, capabilities: ["CAN_ACCEPT", "CAN_DECLINE"] };
const sent = (capabilities: string[]) => ({
  id: "r2",
  email: "mia@example.com",
  capabilities,
});
const lists = (sent: object[] = [], received: object[] = [], capabilities = ["CAN_INVITE"]) => ({
  sent,
  received,
  page: pageOf(received),
  capabilities,
});
const openFriends = async () => {
  const view = mount(FriendsView, { global: { stubs: { teleport: true, RouterLink: true } } });
  await flushPromises();
  return view;
};
const press = async (view: Awaited<ReturnType<typeof openFriends>>, label: string) => {
  await view
    .findAll("button")
    .find((button) => button.text() === label)!
    .trigger("click");
  await flushPromises();
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("FriendsView answering a request", () => {
  it.each([
    ["Accept", api.acceptFriendRequest, api.deleteFriendRequest, [{ ...user, capabilities: [] }]],
    ["Decline", api.deleteFriendRequest, api.acceptFriendRequest, []],
  ])("loads the lists again after %s", async (label, request, other, friends) => {
    api.getFriends
      .mockResolvedValueOnce({ friends: [], page: pageOf([]) })
      .mockResolvedValue({ friends, page: pageOf(friends) });
    api.getFriendRequests.mockResolvedValueOnce(lists([], [incoming])).mockResolvedValue(lists());
    const view = await openFriends();

    await press(view, label);

    expect(request).toHaveBeenCalledExactlyOnceWith("r1");
    expect(other).not.toHaveBeenCalled();
    expect(api.getFriends).toHaveBeenCalledTimes(2);
    expect(api.getFriendRequests).toHaveBeenCalledTimes(2);
    expect(view.findAllComponents(FriendRow)).toHaveLength(friends.length);
    expect(view.text()).not.toContain("Accept");
  });
});

describe("FriendsView invitation", () => {
  it("sends the trimmed address, closes and starts empty next time", async () => {
    api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
    api.getFriendRequests.mockResolvedValueOnce(lists()).mockResolvedValue(lists([sent([])]));
    const view = await openFriends();

    await view.get("header button").trigger("click");
    await view.get("dialog input").setValue(" friend@example.com ");
    await view.get("dialog form").trigger("submit");
    await flushValidation();

    expect(api.createFriendRequest).toHaveBeenCalledExactlyOnceWith("friend@example.com");
    expect(view.find("dialog").exists()).toBe(false);
    expect(view.text()).toContain("mia@example.com");
    expect(api.getFriendRequests).toHaveBeenCalledTimes(2);
    await view.get("header button").trigger("click");
    expect(view.get<HTMLInputElement>("dialog input").element.value).toBe("");
  });
});

describe("FriendsView capabilities", () => {
  it.each([
    [["CAN_INVITE"], [], ["＋ Add a friend"]],
    [[], ["CAN_ACCEPT"], ["Accept"]],
    [[], ["CAN_DECLINE"], ["Decline"]],
    [[], [], []],
  ])(
    "offers only what the list %j and the request %j allow",
    async (listed, requested, expected) => {
      api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
      api.getFriendRequests.mockResolvedValue(
        lists([], [{ ...incoming, capabilities: requested }], listed),
      );

      const view = await openFriends();

      expect(view.findAll("button").map((button) => button.text())).toEqual(expected);
      expect(api.getFriendRequests).toHaveBeenCalledExactlyOnceWith(expect.any(AbortSignal), {
        limit: 50,
        offset: 0,
      });
    },
  );

  describe("FriendsView sent request", () => {
    it("cancels it and loads the lists again", async () => {
      api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
      api.getFriendRequests
        .mockResolvedValueOnce(lists([sent(["CAN_CANCEL"])]))
        .mockResolvedValue(lists());
      const view = await openFriends();

      await press(view, "Cancel invitation");

      expect(api.deleteFriendRequest).toHaveBeenCalledExactlyOnceWith("r2");
      expect(api.getFriendRequests).toHaveBeenCalledTimes(2);
      expect(view.text()).not.toContain("mia@example.com");
    });

    it("offers nothing the request does not allow", async () => {
      api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
      api.getFriendRequests.mockResolvedValue(lists([sent([])], [], []));

      const view = await openFriends();

      expect(view.text()).toContain("mia@example.com");
      expect(view.findAll("button").map((button) => button.text())).toEqual(["Resend invitation"]);
      expect(api.getFriendRequests).toHaveBeenCalledTimes(1);
    });

    describe("resending", () => {
      const openSent = async () => {
        api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
        api.getFriendRequests.mockResolvedValue(lists([sent(["CAN_CANCEL"])]));
        return openFriends();
      };

      it("sends the invitation again and keeps the lists", async () => {
        const view = await openSent();

        await press(view, "Resend invitation");

        expect(api.resendFriendRequest).toHaveBeenCalledExactlyOnceWith("r2");
        expect(toast.showSuccess).toHaveBeenCalledExactlyOnceWith("Invitation sent again");
        expect(toast.showError).not.toHaveBeenCalled();
        expect(api.getFriendRequests).toHaveBeenCalledTimes(1);
      });

      it("says so when the invitation went out less than an hour ago", async () => {
        api.resendFriendRequest.mockRejectedValueOnce(new HttpError(409));
        const view = await openSent();

        await press(view, "Resend invitation");

        expect(toast.showError).toHaveBeenCalledExactlyOnceWith(
          "The invitation was sent less than an hour ago. Try again later.",
        );
        expect(toast.showSuccess).not.toHaveBeenCalled();
        expect(api.getFriendRequests).toHaveBeenCalledTimes(1);
      });

      it("loads the lists again when the request is gone", async () => {
        api.resendFriendRequest.mockRejectedValueOnce(new HttpError(404));
        const view = await openSent();

        await press(view, "Resend invitation");

        expect(toast.showError).toHaveBeenCalledExactlyOnceWith(
          "This invitation no longer exists.",
        );
        expect(api.getFriendRequests).toHaveBeenCalledTimes(2);
      });

      it("leaves the failure of any other status to the generic error", async () => {
        api.resendFriendRequest.mockRejectedValueOnce(new HttpError(429));
        const view = await openSent();

        await press(view, "Resend invitation");

        expect(toast.showError).not.toHaveBeenCalled();
        expect(toast.showSuccess).not.toHaveBeenCalled();
        expect(api.getFriendRequests).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("FriendsView pending write", () => {
    it("marks only the button that started it", async () => {
      const other = { id: "r3", user: { ...user, id: "u2" }, capabilities: ["CAN_ACCEPT"] };
      api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
      api.getFriendRequests.mockResolvedValue(lists([], [incoming, other]));
      api.acceptFriendRequest.mockReturnValue(new Promise(() => {}));
      const view = await openFriends();

      await press(view, "Accept");

      const saving = view.findAll('[aria-busy="true"]');
      expect(saving.map((button) => button.text())).toEqual(["Accept"]);
      expect(view.findAll("button[disabled]")).toHaveLength(3);
      expect(api.acceptFriendRequest).toHaveBeenCalledExactlyOnceWith("r1");
    });
  });
});

describe("FriendsView removing a friend", () => {
  const friend = { ...user, capabilities: ["CAN_REMOVE"] };
  const remove = 'button[aria-label="Remove Mia Stone from friends"]';

  beforeEach(() => {
    api.getFriends
      .mockResolvedValueOnce({ friends: [friend], page: pageOf([friend]) })
      .mockResolvedValue({ friends: [], page: pageOf([]) });
    api.getFriendRequests.mockResolvedValue(lists());
  });

  it("hands the email of each friend to its row", async () => {
    const view = await openFriends();

    expect(view.getComponent(FriendRow).props("friend").email).toBe("mia.stone@example.com");
  });

  it("asks first, then removes and loads the lists again", async () => {
    const view = await openFriends();
    await view.get(remove).trigger("click");
    expect(view.get("dialog").text()).toContain("Remove Mia Stone from friends?");
    expect(api.removeFriend).not.toHaveBeenCalled();

    await view.get('[data-testid="confirm"]').trigger("click");
    await flushPromises();

    expect(api.removeFriend).toHaveBeenCalledExactlyOnceWith("u1");
    expect(api.getFriends).toHaveBeenCalledTimes(2);
    expect(view.find("dialog").exists()).toBe(false);
    expect(view.findAllComponents(FriendRow)).toHaveLength(0);
  });

  it("keeps the friend when the question is dismissed", async () => {
    const view = await openFriends();
    await view.get(remove).trigger("click");

    await press(view, "Cancel");

    expect(view.find("dialog").exists()).toBe(false);
    expect(api.removeFriend).not.toHaveBeenCalled();
    expect(view.findAllComponents(FriendRow)).toHaveLength(1);
  });
});

describe("FriendsView friend without the capability", () => {
  it("offers no removal", async () => {
    api.getFriends.mockResolvedValue({
      friends: [{ ...user, capabilities: [] }],
      page: pageOf([{ ...user, capabilities: [] }]),
    });
    api.getFriendRequests.mockResolvedValue(lists([], [], []));

    const view = await openFriends();

    expect(view.findAllComponents(FriendRow)).toHaveLength(1);
    expect(view.findAll("button")).toHaveLength(0);
    expect(api.getFriends).toHaveBeenCalledTimes(1);
  });
});

describe("FriendsView paging", () => {
  it("loads the next page of the friends, and of the requests only when they have more", async () => {
    const second = { ...user, id: "u2", name: "Zed Long", capabilities: [] };
    const first = { ...user, capabilities: [] };
    api.getFriends
      .mockResolvedValueOnce({ friends: [first], page: { total: 2, limit: 50, offset: 0 } })
      .mockResolvedValueOnce({ friends: [second], page: { total: 2, limit: 50, offset: 50 } });
    api.getFriendRequests.mockResolvedValue(lists());
    const view = await openFriends();
    expect(view.findAllComponents(FriendRow)).toHaveLength(1);
    expect(view.findAll("button").filter((b) => b.text() === "Load more")).toHaveLength(1);

    await press(view, "Load more");

    expect(view.findAllComponents(FriendRow)).toHaveLength(2);
    expect(view.findAllComponents(FriendRow).map((row) => row.props("friend").name)).toEqual([
      "Mia Stone",
      "Zed Long",
    ]);
    expect(view.findAll("button").filter((b) => b.text() === "Load more")).toHaveLength(0);
    expect(api.getFriends).toHaveBeenLastCalledWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 50,
    });
    expect(api.getFriendRequests).toHaveBeenLastCalledWith(expect.any(AbortSignal), {
      limit: 50,
      offset: 50,
    });
  });

  it("offers no more when the page holds everything", async () => {
    api.getFriends.mockResolvedValue({ friends: [], page: pageOf([]) });
    api.getFriendRequests.mockResolvedValue(lists());

    const view = await openFriends();

    expect(view.text()).not.toContain("Load more");
  });
});
