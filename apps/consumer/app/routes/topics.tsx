import { data, useFetcher, useLoaderData } from 'react-router';
import { eq, and } from 'drizzle-orm';
import type { Route } from './+types/topics';
import { getUserId } from '~/lib/auth.server';
import { getDb } from '~/lib/db.server';
import { topics as topicsTable, userTopicSubscriptions } from '@demonstration/shared';

export function meta() {
  return [{ title: 'Topics - DemoHub' }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const userId = await getUserId(request);
  const db = getDb();

  const topics = await db.select().from(topicsTable).orderBy(topicsTable.name);

  let subscribedTopicIds: string[] = [];
  if (userId) {
    const subs = await db
      .select({ topicId: userTopicSubscriptions.topicId })
      .from(userTopicSubscriptions)
      .where(eq(userTopicSubscriptions.userId, userId));
    subscribedTopicIds = subs.map((s) => s.topicId);
  }

  return data({ topics, subscribedTopicIds, isLoggedIn: !!userId });
}

export async function action({ request }: Route.ActionArgs) {
  const { getUserId: getUid } = await import('~/lib/auth.server');
  const userId = await getUid(request);
  if (!userId) return data({ error: 'Not authenticated' }, { status: 401 });

  const db = getDb();
  const formData = await request.formData();
  const topicId = formData.get('topicId') as string;
  const intent = formData.get('intent') as string;

  if (intent === 'subscribe') {
    await db.insert(userTopicSubscriptions).values({ userId, topicId }).onConflictDoNothing();
  } else if (intent === 'unsubscribe') {
    await db
      .delete(userTopicSubscriptions)
      .where(
        and(eq(userTopicSubscriptions.userId, userId), eq(userTopicSubscriptions.topicId, topicId)),
      );
  }

  return data({ ok: true });
}

export default function Topics() {
  const { topics, subscribedTopicIds, isLoggedIn } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  const optimisticSubscriptions = new Set(subscribedTopicIds);
  if (fetcher.formData) {
    const topicId = fetcher.formData.get('topicId') as string;
    const intent = fetcher.formData.get('intent') as string;
    if (intent === 'subscribe') optimisticSubscriptions.add(topicId);
    if (intent === 'unsubscribe') optimisticSubscriptions.delete(topicId);
  }

  function handleToggle(topicId: string) {
    if (!isLoggedIn) {
      window.location.href = '/login';
      return;
    }
    const isSubscribed = optimisticSubscriptions.has(topicId);
    fetcher.submit(
      { topicId, intent: isSubscribed ? 'unsubscribe' : 'subscribe' },
      { method: 'post' },
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-gray-100">Topics</h1>
      <p className="mb-8 text-gray-600 dark:text-gray-400">
        Follow topics you care about to see relevant initiatives in your feed.
      </p>

      {topics.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <div
              key={topic.id}
              className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900"
            >
              <a href={`/topics/${topic.slug}`} className="flex items-center gap-3">
                {topic.icon && <span className="text-2xl">{topic.icon}</span>}
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-gray-100">{topic.name}</h3>
                  {topic.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">{topic.description}</p>
                  )}
                </div>
              </a>
              <button
                type="button"
                onClick={() => handleToggle(topic.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${optimisticSubscriptions.has(topic.id) ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'}`}
              >
                {optimisticSubscriptions.has(topic.id) ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-gray-500">No topics available yet.</p>
      )}
    </div>
  );
}
