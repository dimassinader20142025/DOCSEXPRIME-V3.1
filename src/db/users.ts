import { and, desc, eq } from 'drizzle-orm';
import { getSqlDb } from './index.ts';
import { clinicalJournalEntries, users } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  preferredLanguage?: string
) {
  try {
    const result = await getSqlDb()
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
        preferredLanguage: preferredLanguage || 'fr',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(displayName ? { displayName } : {}),
          ...(preferredLanguage ? { preferredLanguage } : {}),
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert user:', error);
    throw new Error('User persistence operation failed.', { cause: error });
  }
}

export async function getUserJournalEntries(uid: string) {
  try {
    return await getSqlDb()
      .select({
        id: clinicalJournalEntries.id,
        title: clinicalJournalEntries.title,
        content: clinicalJournalEntries.content,
        category: clinicalJournalEntries.category,
        language: clinicalJournalEntries.language,
        moodScore: clinicalJournalEntries.moodScore,
        createdAt: clinicalJournalEntries.createdAt,
        updatedAt: clinicalJournalEntries.updatedAt,
      })
      .from(clinicalJournalEntries)
      .innerJoin(users, eq(clinicalJournalEntries.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(clinicalJournalEntries.createdAt));
  } catch (error) {
    console.error('Failed to fetch journal entries:', error);
    throw new Error('Unable to load journal entries right now.', { cause: error });
  }
}

export async function createUserJournalEntry(
  uid: string,
  email: string,
  input: {
    title: string;
    content: string;
    category: string;
    language: string;
    moodScore?: number | null;
    displayName?: string;
  }
) {
  try {
    const userRecord = await getOrCreateUser(uid, email, input.displayName, input.language);
    const inserted = await getSqlDb()
      .insert(clinicalJournalEntries)
      .values({
        userId: userRecord.id,
        title: input.title,
        content: input.content,
        category: input.category,
        language: input.language,
        moodScore: input.moodScore ?? null,
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Failed to create journal entry:', error);
    throw new Error('Unable to save journal entry right now.', { cause: error });
  }
}

export async function deleteUserJournalEntry(uid: string, entryId: number): Promise<boolean> {
  try {
    const existingUser = await getSqlDb()
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (!existingUser[0]) {
      return false;
    }

    const deleted = await getSqlDb()
      .delete(clinicalJournalEntries)
      .where(
        and(
          eq(clinicalJournalEntries.id, entryId),
          eq(clinicalJournalEntries.userId, existingUser[0].id)
        )
      )
      .returning({ id: clinicalJournalEntries.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Failed to delete journal entry:', error);
    throw new Error('Unable to delete journal entry right now.', { cause: error });
  }
}
