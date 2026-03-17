import { data, Form, Link, useLoaderData } from 'react-router';
import { eq, and, gte, inArray } from 'drizzle-orm';
import type { Route } from './+types/dashboard';
import { requireUserId, logout } from '~/lib/auth.server';
import { getDb } from '~/lib/db.server';
import {
  initiatives as initiativesTable,
  initiativeDates,
  userTopicSubscriptions,
  userInitiativeSubscriptions,
  userDateRsvps,
} from '@demonstration/shared';

export function meta() {
  return [{ title: 'My Dashboard - DemoHub' }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await requireUserId(request);
  const db = getDb();

  const topicSubs = await db.query.userTopicSubscriptions.findMany({
    where: eq(userTopicSubscriptions.userId, userId),
    with: { topic: true },
  });
  const topics = topicSubs.map((s) => s.topic);

  const initSubs = await db.query.userInitiativeSubscriptions.findMany({
    where: eq(userInitiativeSubscriptions.userId, userId),
    with: { initiative: true },
  });
  const initiatives = initSubs.map((s) => s.initiative);

  // Get upcoming dates from followed topics
  const topicIds = topics.map((t) => t.id);
  let topicDates: Array<{
    id: string;
    dateTime: Date;
    locationName: string | null;
    initiative: { id: string; title: string } | null;
    source: 'topic';
  }> = [];
  if (topicIds.length > 0) {
    const topicInitiatives = await db
      .select({ id: initiativesTable.id })
      .from(initiativesTable)
      .where(inArray(initiativesTable.topicId, topicIds));
    const topicInitIds = topicInitiatives.map((i) => i.id);
    if (topicInitIds.length > 0) {
      const dates = await db.query.initiativeDates.findMany({
        where: and(
          inArray(initiativeDates.initiativeId, topicInitIds),
          gte(initiativeDates.dateTime, new Date()),
        ),
        with: { initiative: true },
      });
      topicDates = dates.map((d) => ({
        id: d.id,
        dateTime: d.dateTime,
        locationName: d.locationName,
        initiative: d.initiative ? { id: d.initiative.id, title: d.initiative.title } : null,
        source: 'topic' as const,
      }));
    }
  }

  // Get dates the user has RSVP'd to
  const rsvps = await db.query.userDateRsvps.findMany({
    where: and(
      eq(userDateRsvps.userId, userId),
      inArray(userDateRsvps.status, ['going', 'interested']),
    ),
    with: { initiativeDate: { with: { initiative: true } } },
  });
  const rsvpDates = rsvps
    .filter((r) => r.initiativeDate && new Date(r.initiativeDate.dateTime) >= new Date())
    .map((r) => ({
      id: r.initiativeDate!.id,
      dateTime: r.initiativeDate!.dateTime,
      locationName: r.initiativeDate!.locationName,
      initiative: r.initiativeDate!.initiative
        ? { id: r.initiativeDate!.initiative.id, title: r.initiativeDate!.initiative.title }
        : null,
      source: 'rsvp' as const,
      rsvpStatus: r.status as 'going' | 'interested',
    }));

  // Merge and deduplicate (RSVPs take priority)
  const rsvpDateIds = new Set(rsvpDates.map((d) => d.id));
  const allDates = [
    ...rsvpDates,
    ...topicDates.filter((d) => !rsvpDateIds.has(d.id)),
  ].sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());

  return data({ topics, initiatives, upcomingDates: allDates });
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  if (formData.get('intent') === 'logout') {
    return logout(request);
  }
  return data({ ok: true });
}

export default function Dashboard() {
  const { topics, initiatives, upcomingDates } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">My Dashboard</h1>
        <Form method="post">
          <input type="hidden" name="intent" value="logout" />
          <button
            type="submit"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Sign out
          </button>
        </Form>
      </div>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
          Upcoming Demos
        </h2>
        {upcomingDates.length > 0 ? (
          <div className="space-y-3">
            {upcomingDates.map((dateItem) => {
              if (!dateItem.initiative) return null;
              return (
                <div
                  key={dateItem.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div>
                    <Link
                      to={`/initiatives/${dateItem.initiative.id}`}
                      className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {dateItem.initiative.title}
                    </Link>
                    <p className="text-sm text-gray-500">
                      {new Date(dateItem.dateTime).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                      {dateItem.locationName && ` - ${dateItem.locationName}`}
                    </p>
                  </div>
                  {'rsvpStatus' in dateItem ? (
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${dateItem.rsvpStatus === 'going' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'}`}
                    >
                      {dateItem.rsvpStatus === 'going' ? 'Going' : 'Interested'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                      From your topics
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-gray-300 py-8 text-center text-gray-500 dark:border-gray-700">
            No upcoming demos.{' '}
            <Link to="/topics" className="text-indigo-600 hover:underline dark:text-indigo-400">
              Browse topics
            </Link>{' '}
            to find something.
          </p>
        )}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">My Topics</h2>
        {topics.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                to={`/topics/${topic.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                {topic.icon && <span>{topic.icon}</span>}
                {topic.name}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">
            Not following any topics yet.{' '}
            <Link to="/topics" className="text-indigo-600 hover:underline dark:text-indigo-400">
              Browse topics
            </Link>
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
          Followed Initiatives
        </h2>
        {initiatives.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {initiatives.map((init) => (
              <Link
                key={init.id}
                to={`/initiatives/${init.id}`}
                className="rounded-xl border border-gray-200 bg-white p-4 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <h3 className="font-medium text-gray-900 dark:text-gray-100">{init.title}</h3>
                {init.locationName && (
                  <p className="mt-1 text-xs text-gray-500">{init.locationName}</p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Not following any initiatives yet.</p>
        )}
      </section>
    </div>
  );
}
