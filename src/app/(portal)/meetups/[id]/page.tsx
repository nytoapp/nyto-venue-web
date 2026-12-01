"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import {
  EmptyState,
  ErrorBanner,
  PageHeader,
  Skeleton,
} from "@/components/ui/Page";
import { getVenueMeetup } from "@/lib/api/meetups";
import { formatNightWhen, guestLabel } from "@/lib/format";
import { useVenueResource } from "@/lib/hooks/useVenueResource";
import { useAuth } from "@/providers/auth-provider";
import { useVenue } from "@/providers/venue-provider";

export default function VenueMeetupDetailPage() {
  const params = useParams();
  const meetupId = String(params.id ?? "");
  const { mockMode } = useAuth();
  const { venue } = useVenue();
  const venueId = venue?.id;

  const res = useVenueResource(
    Boolean(venueId && meetupId),
    async (token) => {
      if (mockMode) return null;
      const out = await getVenueMeetup(token, venueId!, meetupId);
      return out.meetup;
    },
    [venueId, meetupId, mockMode],
  );

  if (res.loading) return <Skeleton className="h-40" />;
  if (res.error) return <ErrorBanner message={res.error} />;
  if (!res.data) {
    return (
      <EmptyState
        title="Meetup not found"
        body="This meetup is not linked to your venue."
      />
    );
  }

  const meetup = res.data;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Meetup"
        title={meetup.title}
        description={`${formatNightWhen(meetup.startsAt)} · ${meetup.publicLocation}`}
      />
      <Link href="/meetups" className="text-[13px] font-semibold text-accent">
        ← Meetups with you
      </Link>

      <div className="rounded-2xl border border-border bg-white p-5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-text-faint">
          Door location
        </p>
        <p className="mt-2 text-[14px] text-ink">
          {meetup.exactLocation || meetup.publicLocation}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        <div className="border-b border-border px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-text-faint">
          Attendees
        </div>
        <ul className="divide-y divide-border">
          {meetup.attendees.length === 0 ? (
            <li className="px-5 py-4 text-[13px] text-text-muted">
              No confirmed guests yet.
            </li>
          ) : (
            meetup.attendees.map((a) => (
              <li
                key={a.id}
                className="flex items-center justify-between gap-3 px-5 py-3"
              >
                <div>
                  <p className="text-[14px] font-semibold text-ink">
                    {guestLabel(a.user)}
                  </p>
                  <p className="text-[12px] text-text-faint">
                    {a.checkInCode ?? "—"}
                  </p>
                </div>
                <Badge>{a.status}</Badge>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
