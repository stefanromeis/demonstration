import { data, Link, useFetcher, useLoaderData } from 'react-router';
import { eq, and, gte, inArray, sql } from 'drizzle-orm';
import type { Route } from './+types/initiatives.$id';
import { getUserId } from '~/lib/auth.server';
import { getDb } from '~/lib/db.server';
import {
  initiatives as initiativesTable,
  initiativeDates,
  userInitiativeSubscriptions,
  userDateRsvps,
} from '@demonstration/shared';
import { DateCard } from '~/components/date-card';

export function meta({ data: routeData }: Route.MetaArgs) {
  const initiative = routeData?.initiative;
  return [{ title: initiative ? `${initiative.title} - DemoHub` : 'Initiative - DemoHub' }];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const userId = await getUserId(request);
  const db = getDb();

  const initiative = await db.query.initiatives.findFirst({
    where: eq(initiativesTable.id, params.id),
    with: { topic: true },
  });
  if (!initiative) throw new Response('Initiative not found', { status: 404 });

  const dates = await db
    .select()
    .from(initiativeDates)
    .where(
      and(
        eq(initiativeDates.initiativeId, initiative.id),
        gte(initiativeDates.dateTime, new Date()),
      ),
    )
    .orderBy(initiativeDates.dateTime);

  const dateIds = dates.map((d) => d.id);
  let rsvpCounts: Record<string, number> = {};
  if (dateIds.length > 0) {
    const counts = await db
      .select({
        initiativeDateId: userDateRsvps.initiativeDateId,
        count: sql<number>`count(*)::int`,
      })
      .from(userDateRsvps)
      .where(
        and(inArray(userDateRsvps.initiativeDateId, dateIds), eq(userDateRsvps.status, 'going')),
      )
      .groupBy(userDateRsvps.initiativeDateId);
    for (const c of counts) rsvpCounts[c.initiativeDateId] = c.count;
  }

  let isFollowing = false;
  let userRsvps: Record<string, 'going' | 'interested' | 'not_going'> = {};
  if (userId) {
    const [sub] = await db
      .select()
      .from(userInitiativeSubscriptions)
      .where(
        and(
          eq(userInitiativeSubscriptions.userId, userId),
          eq(userInitiativeSubscriptions.initiativeId, initiative.id),
        ),
      )
      .limit(1);
    isFollowing = !!sub;

    if (dateIds.length > 0) {
      const rsvps = await db
        .select()
        .from(userDateRsvps)
        .where(
          and(eq(userDateRsvps.userId, userId), inArray(userDateRsvps.initiativeDateId, dateIds)),
        );
      for (const r of rsvps) {
        if (r.status) userRsvps[r.initiativeDateId] = r.status;
      }
    }
  }

  const datesWithCounts = dates.map((d) => ({ ...d, rsvp_count: rsvpCounts[d.id] ?? 0 }));
  return data({ initiative, dates: datesWithCounts, isFollowing, userRsvps, isLoggedIn: !!userId });
}

export async function action({ request }: Route.ActionArgs) {
  const { getUserId: getUid } = await import('~/lib/auth.server');
  const userId = await getUid(request);
  if (!userId) return data({ error: 'Not authenticated' }, { status: 401 });

  const db = getDb();
  const formData = await request.formData();
  const intent = formData.get('intent') as string;

  if (intent === 'follow') {
    const initiativeId = formData.get('initiativeId') as string;
    await db
      .insert(userInitiativeSubscriptions)
      .values({ userId, initiativeId })
      .onConflictDoNothing();
  } else if (intent === 'unfollow') {
    const initiativeId = formData.get('initiativeId') as string;
    await db
      .delete(userInitiativeSubscriptions)
      .where(
        and(
          eq(userInitiativeSubscriptions.userId, userId),
          eq(userInitiativeSubscriptions.initiativeId, initiativeId),
        ),
      );
  } else if (intent === 'rsvp') {
    const dateId = formData.get('dateId') as string;
    const status = formData.get('status') as 'going' | 'interested' | 'not_going';
    await db
      .insert(userDateRsvps)
      .values({ userId, initiativeDateId: dateId, status })
      .onConflictDoUpdate({
        target: [userDateRsvps.userId, userDateRsvps.initiativeDateId],
        set: { status },
      });
  }

  return data({ ok: true });
}

export default function InitiativeDetail() {
  const { initiative, dates, isFollowing, userRsvps, isLoggedIn } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  const optimisticFollowing = (() => {
    if (fetcher.formData) {
      const intent = fetcher.formData.get('intent');
      if (intent === 'follow') return true;
      if (intent === 'unfollow') return false;
    }
    return isFollowing;
  })();

  function handleFollow() {
    if (!isLoggedIn) {
      window.location.href = '/login';
      return;
    }
    fetcher.submit(
      { intent: optimisticFollowing ? 'unfollow' : 'follow', initiativeId: initiative.id },
      { method: 'post' },
    );
  }

  function handleRsvp(dateId: string, status: 'going' | 'interested' | 'not_going') {
    if (!isLoggedIn) {
      window.location.href = '/login';
      return;
    }
    fetcher.submit({ intent: 'rsvp', dateId, status }, { method: 'post' });
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {initiative.topic && (
        <Link
          to={`/topics/${initiative.topic.slug}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
        >
          &larr; {initiative.topic.icon} {initiative.topic.name}
        </Link>
      )}

      {initiative.imageUrl && (
        <div className="mb-6 aspect-video overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800">
          <img
            src={initiative.imageUrl}
            alt={initiative.title}
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {initiative.title}
          </h1>
          {initiative.organizerName && (
            <p className="mt-1 text-sm text-gray-500">Organized by {initiative.organizerName}</p>
          )}
          {initiative.locationName && (
            <p className="mt-1 text-sm text-gray-500">{initiative.locationName}</p>
          )}
        </div>
        <button
          type="button"
          onClick={handleFollow}
          className={`shrink-0 rounded-lg px-5 py-2 text-sm font-medium transition-colors ${optimisticFollowing ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-300' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
        >
          {optimisticFollowing ? 'Following' : 'Follow'}
        </button>
      </div>

      {initiative.description && (
        <div className="mb-8">
          <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
            {initiative.description}
          </p>
        </div>
      )}

      <section>
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
          Upcoming Dates
        </h2>
        {dates.length > 0 ? (
          <div className="space-y-3">
            {dates.map((date) => (
              <DateCard
                key={date.id}
                date={date}
                userRsvpStatus={userRsvps[date.id] ?? null}
                onRsvp={handleRsvp}
              />
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">No upcoming dates scheduled yet.</p>
        )}
      </section>
    </div>
  );
}
