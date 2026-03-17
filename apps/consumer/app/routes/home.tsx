import { data, Link, useLoaderData } from 'react-router';
import { desc, eq } from 'drizzle-orm';
import type { Route } from './+types/home';
import { getUserId } from '~/lib/auth.server';
import { getDb } from '~/lib/db.server';
import {
  topics as topicsTable,
  initiatives as initiativesTable,
  userTopicSubscriptions,
} from '@demonstration/shared';
import { InitiativeCard } from '~/components/initiative-card';
import { TopicChip } from '~/components/topic-chip';

export function meta() {
  return [
    { title: 'DemoHub - Find & Join Demonstrations' },
    { name: 'description', content: 'Discover demonstrations and initiatives you care about.' },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUserId(request);
  const db = getDb();

  const topics = await db.select().from(topicsTable).orderBy(topicsTable.name).limit(10);

  const allInitiatives = await db.query.initiatives.findMany({
    with: { topic: true },
    orderBy: [desc(initiativesTable.createdAt)],
    limit: 6,
  });

  let subscribedTopicIds: string[] = [];
  if (userId) {
    const subs = await db
      .select({ topicId: userTopicSubscriptions.topicId })
      .from(userTopicSubscriptions)
      .where(eq(userTopicSubscriptions.userId, userId));
    subscribedTopicIds = subs.map((s) => s.topicId);
  }

  return data({ topics, initiatives: allInitiatives, subscribedTopicIds, isLoggedIn: !!userId });
}

export default function Home() {
  const { topics, initiatives, subscribedTopicIds, isLoggedIn } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <section className="mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          Stand Up for What Matters
        </h1>
        <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
          Discover demonstrations and initiatives near you. Subscribe to causes, RSVP to events, and
          make your voice heard.
        </p>
        {!isLoggedIn && (
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/signup"
              className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              Get Started
            </Link>
            <Link
              to="/topics"
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Browse Topics
            </Link>
          </div>
        )}
      </section>

      {topics.length > 0 && (
        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Topics</h2>
            <Link
              to="/topics"
              className="text-sm text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <TopicChip
                key={topic.id}
                topic={topic}
                isSubscribed={subscribedTopicIds.includes(topic.id)}
                linkTo={`/topics/${topic.slug}`}
              />
            ))}
          </div>
        </section>
      )}

      {initiatives.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
            Recent Initiatives
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {initiatives.map((initiative) => (
              <InitiativeCard key={initiative.id} initiative={initiative} />
            ))}
          </div>
        </section>
      )}

      {initiatives.length === 0 && (
        <section className="py-16 text-center">
          <p className="text-gray-500 dark:text-gray-400">No initiatives yet. Check back soon!</p>
        </section>
      )}
    </div>
  );
}
