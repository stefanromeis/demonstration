import type { topics } from '@demonstration/shared';

type Topic = typeof topics.$inferSelect;

interface TopicChipProps {
  topic: Topic;
  isSubscribed?: boolean;
  onToggle?: (topicId: string) => void;
  linkTo?: string;
}

export function TopicChip({ topic, isSubscribed, onToggle, linkTo }: TopicChipProps) {
  const content = (
    <>
      {topic.icon && <span className="text-lg">{topic.icon}</span>}
      <span>{topic.name}</span>
      {onToggle && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggle(topic.id);
          }}
          className={`ml-1 rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
            isSubscribed
              ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900 dark:text-indigo-300'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400'
          }`}
        >
          {isSubscribed ? 'Following' : 'Follow'}
        </button>
      )}
    </>
  );

  const className =
    'inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800';

  if (linkTo) {
    return (
      <a href={linkTo} className={className}>
        {content}
      </a>
    );
  }

  return <div className={className}>{content}</div>;
}
