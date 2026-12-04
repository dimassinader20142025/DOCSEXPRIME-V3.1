import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  preferredLanguage: text('preferred_language').notNull().default('fr'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const clinicalJournalEntries = pgTable('clinical_journal_entries', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  category: text('category').notNull().default('personal'),
  language: text('language').notNull().default('fr'),
  moodScore: integer('mood_score'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const questions = pgTable('questions', {
  id: text('id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer'),
  language: text('language').notNull().default('fr'),
  authorAge: integer('author_age'),
  authorGender: text('author_gender'),
  clinicalNote: text('clinical_note'),
  createdAt: text('created_at').notNull(),
  answeredAt: text('answered_at'),
});

export const articles = pgTable('articles', {
  id: text('id').primaryKey(),
  rubricId: text('rubric_id').notNull(),
  titleFr: text('title_fr').notNull(),
  titleAr: text('title_ar').notNull(),
  titleEn: text('title_en').notNull(),
  summaryFr: text('summary_fr'),
  summaryAr: text('summary_ar'),
  summaryEn: text('summary_en'),
  contentFr: text('content_fr').notNull(),
  contentAr: text('content_ar').notNull(),
  contentEn: text('content_en').notNull(),
  imageUrl: text('image_url'),
  isVideo: integer('is_video').default(0),
  videoUrl: text('video_url'),
  references: text('references'),
  scientific: integer('scientific').default(0),
  createdAt: text('created_at').notNull(),
});

export const clinicianConfig = pgTable('clinician_config', {
  id: text('id').primaryKey(),
  passcodeHash: text('passcode_hash').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  journalEntries: many(clinicalJournalEntries),
}));

export const clinicalJournalEntriesRelations = relations(
  clinicalJournalEntries,
  ({ one }) => ({
    author: one(users, {
      fields: [clinicalJournalEntries.userId],
      references: [users.id],
    }),
  })
);
