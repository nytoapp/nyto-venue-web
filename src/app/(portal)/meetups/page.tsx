"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import {
  EmptyState,
  ErrorBanner,
  PageHeader,
  Skeleton,
} from "@/components/ui/Page";
import { listVenueMeetups } from "@/lib/api/meetups";
import { formatNightWhen } from "@/lib/format";
import { useVenueResource } from "@/lib/hooks/useVenueResource";
import { useAuth } from "@/providers/auth-provider";
import { useVenue } from "@/providers/venue-provider";

export default function VenueMeetupsPage() {
  const { mockMode } = useAuth();
  const { venue, loading: venueLoading } = useVenue();
  const venueId = venue?.id;

  const res = useVenueResource(
    Boolean(venueId),
    async (token) => {
      if (mockMode) return [];
      const out = await listVenueMeetups(token, venueId!);
      return out.meetups;
    },
    [venueId, mockMode],
    { pollIntervalMs: 20_000 },
  );

  const meetups = res.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Floor"
        title="Meetups with you"
        description="Paid/hosted meetups linked to this venue. NYTO publishes — you check guests in."
      />

      {venueLoading || res.loading ? <Skeleton className="h-24" /> : null}
      {res.error ? <ErrorBanner message={res.error} /> : null}

      {!res.loading && !res.error && meetups.length === 0 ? (
        <EmptyState
          title="No linked meetups"
          body="When NYTO publishes a meetup at your venue, it appears here."
        />
      ) : null}

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
        {meetups.map((m) => (
          <li key={m.id}>
            <Link
              href={`/meetups/${m.id}`}
              className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-bg-soft"
            >
              <div>
                <p className="text-[15px] font-semibold text-ink">{m.title}</p>
                <p className="mt-1 text-[12px] text-text-faint">
                  {formatNightWhen(m.startsAt)} · {m.seatsTaken}/{m.capacity}{" "}
                  seats
                </p>
              </div>
              <Badge>{m.kind}</Badge>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
