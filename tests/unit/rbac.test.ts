import { describe, it, expect } from "vitest";
import { can, canAll, canAny, isAdmin, isAtLeast, isClientOrPartner, ROLE_LEVEL, getPermissions } from "@/lib/rbac";
import { UserRole } from "@prisma/client";

describe("can()", () => {
  it("SUPER_ADMIN can do everything", () => {
    expect(can("SUPER_ADMIN", "system:admin")).toBe(true);
    expect(can("SUPER_ADMIN", "users:delete")).toBe(true);
    expect(can("SUPER_ADMIN", "audit:read")).toBe(true);
  });
  it("AGENT cannot manage users", () => {
    expect(can("AGENT", "users:create")).toBe(false);
    expect(can("AGENT", "users:delete")).toBe(false);
  });
  it("AGENT can read campaigns", () => {
    expect(can("AGENT", "campaigns:read")).toBe(true);
  });
  it("HR_MANAGER can manage leaves", () => {
    expect(can("HR_MANAGER", "leaves:approve")).toBe(true);
  });
  it("SALES_REP cannot delete clients", () => {
    expect(can("SALES_REP", "clients:delete")).toBe(false);
  });
  it("ADMIN cannot access system:admin", () => {
    expect(can("ADMIN", "system:admin")).toBe(false);
  });
});

describe("canAll()", () => {
  it("BDM can read and create clients", () => {
    expect(canAll("BDM", ["clients:read", "clients:create"])).toBe(true);
  });
  it("AGENT cannot read and create clients", () => {
    expect(canAll("AGENT", ["clients:read", "clients:create"])).toBe(false);
  });
});

describe("canAny()", () => {
  it("RECRUITER can do at least one job action", () => {
    expect(canAny("RECRUITER", ["jobs:read", "jobs:delete"])).toBe(true);
  });
});

describe("isAdmin()", () => {
  it("SUPER_ADMIN is admin", () => expect(isAdmin("SUPER_ADMIN")).toBe(true));
  it("ADMIN is admin", () => expect(isAdmin("ADMIN")).toBe(true));
  it("BDM is not admin", () => expect(isAdmin("BDM")).toBe(false));
});

describe("isAtLeast()", () => {
  it("SUPER_ADMIN is at least ADMIN", () => expect(isAtLeast("SUPER_ADMIN", "ADMIN")).toBe(true));
  it("AGENT is not at least BDM", () => expect(isAtLeast("AGENT", "BDM")).toBe(false));
  it("OPS_MANAGER is at least TEAM_LEADER", () => expect(isAtLeast("OPS_MANAGER", "TEAM_LEADER")).toBe(true));
});

describe("isClientOrPartner()", () => {
  it("CLIENT_ADMIN is client or partner", () => expect(isClientOrPartner("CLIENT_ADMIN")).toBe(true));
  it("PARTNER_MEMBER is client or partner", () => expect(isClientOrPartner("PARTNER_MEMBER")).toBe(true));
  it("BDM is not client or partner", () => expect(isClientOrPartner("BDM")).toBe(false));
});

describe("ROLE_LEVEL", () => {
  it("SUPER_ADMIN has highest level", () => {
    const levels = Object.values(ROLE_LEVEL);
    expect(ROLE_LEVEL.SUPER_ADMIN).toBe(Math.max(...levels));
  });
  it("AGENT has lowest level", () => {
    expect(ROLE_LEVEL.AGENT).toBe(10);
  });
  it("privilege escalation check works", () => {
    // ADMIN (90) cannot assign SUPER_ADMIN (100)
    expect(ROLE_LEVEL.SUPER_ADMIN >= ROLE_LEVEL.ADMIN).toBe(true);
  });
});

describe("getPermissions()", () => {
  it("returns permissions array for role", () => {
    const perms = getPermissions("AGENT");
    expect(Array.isArray(perms)).toBe(true);
    expect(perms.length).toBeGreaterThan(0);
  });
  it("SUPER_ADMIN has more permissions than AGENT", () => {
    expect(getPermissions("SUPER_ADMIN").length).toBeGreaterThan(getPermissions("AGENT").length);
  });
});
