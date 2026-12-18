import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import ReservationFilters from "./ReservationFilters.vue";

describe("ReservationFilters", () => {
  it("marks the selected filter and reports a new choice", async () => {
    const filters = mount(ReservationFilters, { props: { modelValue: "ACTIVE" } });

    expect(filters.get('[aria-pressed="true"]').text()).toBe("Active");
    await filters.findAll("button")[3]!.trigger("click");

    expect(filters.emitted("update:modelValue")).toEqual([["CANCELLED"]]);
  });
});
