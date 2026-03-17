import type { initiativeDates } from '@demonstration/shared';

type InitiativeDate = typeof initiativeDates.$inferSelect;

interface DateCardProps {
  date: InitiativeDate & { rsvp_count?: number };
  userRsvpStatus?: 'going' | 'interested' | 'not_going' | null;
  onRsvp?: (dateId: string, status: 'going' | 'interested' | 'not_going') => void;
}

export function DateCard({ date, userRsvpStatus, onRsvp }: DateCardProps) {
  const dateObj = new Date(date.dateTime);
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
  const day = dateObj.getDate();
  const time = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <div className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col items-center justify-center rounded-lg bg-indigo-50 px-3 py-2 dark:bg-indigo-950">
        <span className="text-xs font-medium uppercase text-indigo-600 dark:text-indigo-400">
          {month}
        </span>
        <span className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{day}</span>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {weekday} at {time}
        </p>
        {date.locationName && (
          <p className="text-xs text-gray-500 dark:text-gray-400">{date.locationName}</p>
        )}
        {date.notes && (
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{date.notes}</p>
        )}
        {date.rsvp_count != null && (
          <p className="mt-1 text-xs text-gray-400">
            {date.rsvp_count} {date.rsvp_count === 1 ? 'person' : 'people'} going
          </p>
        )}
      </div>

      {onRsvp && (
        <div className="flex flex-col gap-1">
          <RsvpButton
            label="Going"
            active={userRsvpStatus === 'going'}
            onClick={() => onRsvp(date.id, 'going')}
          />
          <RsvpButton
            label="Interested"
            active={userRsvpStatus === 'interested'}
            onClick={() => onRsvp(date.id, 'interested')}
          />
        </div>
      )}
    </div>
  );
}

function RsvpButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'bg-indigo-600 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );
}
