import type { VenueStaffRole } from "@/lib/types";

export type VenueCapability =
  | "tonight"
  | "door"
  | "nights"
  | "menus"
  | "support"
  | "meetups";

const ROLE_RANK: Record<VenueStaffRole, number> = {
  STAFF: 1,
  MANAGER: 2,
  OWNER: 3,
};

/** Platform ADMIN and venue OWNER/MANAGER can publish; STAFF is floor-only. */
export function capabilitiesForRole(
  staffRole: VenueStaffRole | undefined,
  opts?: { isAdmin?: boolean; canPublishHosted?: boolean },
): Set<VenueCapability> {
  if (opts?.isAdmin) {
    return new Set([
      "tonight",
      "door",
      "nights",
      "menus",
      "support",
      "meetups",
    ]);
  }

  const role = staffRole ?? "STAFF";
  const caps = new Set<VenueCapability>([
    "tonight",
    "door",
    "support",
    "meetups",
  ]);

  if (ROLE_RANK[role] >= ROLE_RANK.MANAGER && opts?.canPublishHosted !== false) {
    caps.add("nights");
    caps.add("menus");
  }

  // NYTO-curated venues stay view-only for publish surfaces.
  if (opts?.canPublishHosted === false) {
    caps.delete("nights");
    caps.delete("menus");
  }

  return caps;
}

export function staffRoleMeets(
  staffRole: VenueStaffRole | undefined,
  minimum: VenueStaffRole,
  isAdmin?: boolean,
): boolean {
  if (isAdmin) return true;
  const role = staffRole ?? "STAFF";
  return ROLE_RANK[role] >= ROLE_RANK[minimum];
}
