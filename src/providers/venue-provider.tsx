"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { venueAccessCheck } from "@/lib/api/auth";
import { listMyVenues } from "@/lib/api/venue";
import {
  getActiveVenueId,
  setActiveVenueId,
} from "@/lib/auth-storage";
import {
  capabilitiesForRole,
  type VenueCapability,
} from "@/lib/capabilities";
import { MOCK_VENUE } from "@/lib/mock/data";
import type { VenueRow, VenueStaffRole } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";

type VenueState = {
  venues: VenueRow[];
  venue: VenueRow | null;
  loading: boolean;
  error: string | null;
  canPublish: boolean;
  staffRole: VenueStaffRole | undefined;
  capabilities: Set<VenueCapability>;
  selectVenue: (venueId: string) => void;
  reload: () => Promise<void>;
};

const VenueContext = createContext<VenueState | null>(null);

export function VenueProvider({ children }: { children: React.ReactNode }) {
  const { user, getToken, mockMode, ready } = useAuth();
  const [venues, setVenues] = useState<VenueRow[]>([]);
  const [venueId, setVenueId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setVenues([]);
      setVenueId(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (mockMode) {
        setVenues([{ ...MOCK_VENUE, staffRole: "OWNER" }]);
        const stored = getActiveVenueId();
        const next = stored === MOCK_VENUE.id ? stored : MOCK_VENUE.id;
        setVenueId(next);
        setActiveVenueId(next);
        return;
      }
      const token = await getToken();
      if (!token) throw new Error("Not signed in");
      const res = await listMyVenues(token);
      const list = res.venues ?? [];
      setVenues(list);
      const stored = getActiveVenueId();
      const stillValid = list.some((v) => v.id === stored);
      const next = stillValid ? stored! : list[0]?.id ?? null;
      setVenueId(next);
      if (next) setActiveVenueId(next);

      if (next) {
        try {
          const access = await venueAccessCheck(token, next);
          if (access.staffRole) {
            setVenues((prev) =>
              prev.map((v) =>
                v.id === next
                  ? { ...v, staffRole: access.staffRole as VenueStaffRole }
                  : v,
              ),
            );
          }
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "No access to this venue",
          );
          setVenues([]);
          setVenueId(null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load venues");
      setVenues([]);
    } finally {
      setLoading(false);
    }
  }, [getToken, mockMode, user]);

  useEffect(() => {
    if (!ready) return;
    void reload();
  }, [ready, reload]);

  const selectVenue = useCallback(
    async (id: string) => {
      setVenueId(id);
      setActiveVenueId(id);
      if (mockMode) return;
      try {
        const token = await getToken();
        if (!token) return;
        const access = await venueAccessCheck(token, id);
        if (access.staffRole) {
          setVenues((prev) =>
            prev.map((v) =>
              v.id === id
                ? { ...v, staffRole: access.staffRole as VenueStaffRole }
                : v,
            ),
          );
        }
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "No access to this venue",
        );
      }
    },
    [getToken, mockMode],
  );

  const venue = useMemo(
    () => venues.find((v) => v.id === venueId) ?? null,
    [venues, venueId],
  );

  const canPublishHosted = venue?.hostedBy === "PARTNER";
  const isAdmin = user?.role === "ADMIN";
  const staffRole = venue?.staffRole;
  const canPublish =
    canPublishHosted &&
    (isAdmin || staffRole === "OWNER" || staffRole === "MANAGER");

  const capabilities = useMemo(
    () =>
      capabilitiesForRole(staffRole, {
        isAdmin,
        canPublishHosted,
      }),
    [staffRole, isAdmin, canPublishHosted],
  );

  const value = useMemo(
    () => ({
      venues,
      venue,
      loading,
      error,
      canPublish,
      staffRole,
      capabilities,
      selectVenue: (id: string) => {
        void selectVenue(id);
      },
      reload,
    }),
    [
      venues,
      venue,
      loading,
      error,
      canPublish,
      staffRole,
      capabilities,
      selectVenue,
      reload,
    ],
  );

  return (
    <VenueContext.Provider value={value}>{children}</VenueContext.Provider>
  );
}

export function useVenue() {
  const ctx = useContext(VenueContext);
  if (!ctx) throw new Error("useVenue must be used within VenueProvider");
  return ctx;
}
