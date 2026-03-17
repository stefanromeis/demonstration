import { data, Link, useLoaderData } from 'react-router';
import { eq, desc } from 'drizzle-orm';
import type { Route } from './+types/topics.$slug';
import { getDb } from '~/lib/db.server';
import { topics as topicsTable, initiatives as initiativesTable } from '@demonstration/shared';
import { InitiativeCard } from '~/components/initiative-card';

export function meta({ data: routeData }: Route.MetaArgs) {
  const topic = routeData?.topic;
  return [{ title: topic ? `${topic.name} - DemoHub` : 'Topic - DemoHub' }];
}

export async function loader({ params }: Route.LoaderArgs) {
  const db = getDb();

  const [topic] = await db
    .select()
    .from(topicsTable)
    .where(eq(topicsTable.slug, params.slug))
    .limit(1);
  if (!topic) throw new Response('Topic not found', { status: 404 });

  const initiatives = await db
    .select()
    .from(initiativesTable)
    .where(eq(initiativesTable.topicId, topic.id))
    .orderBy(desc(initiativesTable.createdAt));

  return data({ topic, initiatives });
}

export default function TopicDetail() {
  const { topic, initiatives } = useLoaderData<typeof loader>();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/topics"
        className="mb-4 inline-block text-sm text-indigo-600 hover:underline dark:text-indigo-400"
      >
        &larr; All topics
      </Link>

      <div className="mb-8 flex items-center gap-3">
        {topic.icon && <span className="text-4xl">{topic.icon}</span>}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{topic.name}</h1>
          {topic.description && (
            <p className="mt-1 text-gray-600 dark:text-gray-400">{topic.description}</p>
          )}
        </div>
      </div>

      {initiatives.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {initiatives.map((initiative) => (
            <InitiativeCard key={initiative.id} initiative={initiative} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-gray-500">
          No initiatives in this topic yet. Check back soon!
        </p>
      )}
    </div>
  );
}
