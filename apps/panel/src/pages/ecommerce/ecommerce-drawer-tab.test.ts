import { describe, expect, it } from "vitest";
import { drawerTabFromLink } from "./ecommerce-utils.js";

describe("drawerTabFromLink", () => {
  it("keeps the tabs the drawer has", () => {
    expect(drawerTabFromLink("overview", false)).toBe("overview");
    expect(drawerTabFromLink("warehouseMapping", true)).toBe("warehouseMapping");
  });

  it("shows the overview for the warehouse tab where it is unavailable", () => {
    expect(drawerTabFromLink("warehouseMapping", false)).toBe("overview");
  });

  it("shows the overview for links to the removed Customer Service and Affiliate tabs", () => {
    expect(drawerTabFromLink("aiCustomerService", true)).toBe("overview");
    expect(drawerTabFromLink("affiliateManagement", true)).toBe("overview");
    expect(drawerTabFromLink(undefined, true)).toBe("overview");
    expect(drawerTabFromLink(null, true)).toBe("overview");
  });
});
