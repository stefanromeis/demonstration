import { pgTable, uuid, text, timestamp, doublePrecision, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Topics / Causes
export const topics = pgTable('topics', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  icon: text('icon'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Initiatives
export const initiatives = pgTable('initiatives', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  description: text('description'),
  topicId: uuid('topic_id').references(() => topics.id, { onDelete: 'set null' }),
  locationName: text('location_name'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  imageUrl: text('image_url'),
  organizerName: text('organizer_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// Scheduled demonstration dates
export const initiativeDates = pgTable('initiative_dates', {
  id: uuid('id').primaryKey().defaultRandom(),
  initiativeId: uuid('initiative_id')
    .references(() => initiatives.id, { onDelete: 'cascade' })
    .notNull(),
  dateTime: timestamp('date_time', { withTimezone: true }).notNull(),
  endTime: timestamp('end_time', { withTimezone: true }),
  locationName: text('location_name'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

// User subscriptions to topics
export const userTopicSubscriptions = pgTable(
  'user_topic_subscriptions',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    topicId: uuid('topic_id')
      .references(() => topics.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.topicId] })],
);

// User subscriptions to initiatives
export const userInitiativeSubscriptions = pgTable(
  'user_initiative_subscriptions',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    initiativeId: uuid('initiative_id')
      .references(() => initiatives.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.initiativeId] })],
);

// RSVPs to specific dates
export const userDateRsvps = pgTable(
  'user_date_rsvps',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    initiativeDateId: uuid('initiative_date_id')
      .references(() => initiativeDates.id, { onDelete: 'cascade' })
      .notNull(),
    status: text('status', { enum: ['going', 'interested', 'not_going'] }).default('going'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.initiativeDateId] })],
);

// Relations
export const topicsRelations = relations(topics, ({ many }) => ({
  initiatives: many(initiatives),
}));

export const initiativesRelations = relations(initiatives, ({ one, many }) => ({
  topic: one(topics, { fields: [initiatives.topicId], references: [topics.id] }),
  dates: many(initiativeDates),
}));

export const initiativeDatesRelations = relations(initiativeDates, ({ one }) => ({
  initiative: one(initiatives, {
    fields: [initiativeDates.initiativeId],
    references: [initiatives.id],
  }),
}));

export const userTopicSubscriptionsRelations = relations(userTopicSubscriptions, ({ one }) => ({
  topic: one(topics, {
    fields: [userTopicSubscriptions.topicId],
    references: [topics.id],
  }),
}));

export const userInitiativeSubscriptionsRelations = relations(
  userInitiativeSubscriptions,
  ({ one }) => ({
    initiative: one(initiatives, {
      fields: [userInitiativeSubscriptions.initiativeId],
      references: [initiatives.id],
    }),
  }),
);

export const userDateRsvpsRelations = relations(userDateRsvps, ({ one }) => ({
  initiativeDate: one(initiativeDates, {
    fields: [userDateRsvps.initiativeDateId],
    references: [initiativeDates.id],
  }),
}));
