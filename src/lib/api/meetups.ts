import { apiRequest } from "@/lib/api/client";

export async function listVenueMeetups(token: string, venueId: string) {
  return apiRequest<{
    ok: true;
    meetups: Array<{
      id: string;
      title: string;
      kind: string;
      status: string;
      startsAt: string;
      capacity: number;
      seatsTaken: number;
      publicLocation: string;
      group?: { id: string; name: string };
    }>;
  }>(`/venue/${venueId}/meetups`, { token });
}

export async function getVenueMeetup(
  token: string,
  venueId: string,
  meetupId: string,
) {
  return apiRequest<{
    ok: true;
    meetup: {
      id: string;
      title: string;
      kind: string;
      status: string;
      startsAt: string;
      capacity: number;
      publicLocation: string;
      exactLocation?: string | null;
      group?: { id: string; name: string };
      attendees: Array<{
        id: string;
        status: string;
        checkInCode: string | null;
        checkedInAt: string | null;
        user: {
          id: string;
          firstName: string | null;
          fullName: string | null;
          phone: string | null;
        };
      }>;
    };
  }>(`/venue/${venueId}/meetups/${meetupId}`, { token });
}
