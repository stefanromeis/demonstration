import { Link } from 'react-router';
import type { initiatives, topics } from '@demonstration/shared';

type Initiative = typeof initiatives.$inferSelect;
type Topic = typeof topics.$inferSelect;

interface InitiativeCardProps {
  initiative: Initiative & { topic?: Topic | null };
}

export function InitiativeCard({ initiative }: InitiativeCardProps) {
  return (
    <Link
      to={`/initiatives/${initiative.id}`}
      className="group block rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
    >
      {initiative.imageUrl && (
        <div className="mb-3 aspect-video overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
          <img
            src={initiative.imageUrl}
            alt={initiative.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        </div>
      )}
      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 dark:text-gray-100 dark:group-hover:text-indigo-400">
        {initiative.title}
      </h3>
      {initiative.description && (
        <p className="mt-1 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
          {initiative.description}
        </p>
      )}
      <div className="mt-3 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
        {initiative.locationName && (
          <span className="flex items-center gap-1">
            <MapPinIcon className="h-3.5 w-3.5" />
            {initiative.locationName}
          </span>
        )}
        {initiative.organizerName && <span>by {initiative.organizerName}</span>}
      </div>
    </Link>
  );
}

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
      />
    </svg>
  );
}
