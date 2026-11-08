import { Preferences } from '@capacitor/preferences';

const PENDING_ATTEMPT_KEY = 'invoice.pending-attempt';

export interface PreferencesStorage {
  get(options: { key: string }): Promise<{ value: string | null }>;
  set(options: { key: string; value: string }): Promise<void>;
  remove(options: { key: string }): Promise<void>;
}

/** Persists an unresolved DTE save so leaving the page cannot enable a duplicate send. */
export class InvoiceAttemptStore {
  constructor(private readonly storage: PreferencesStorage = Preferences) {}

  async hasPending(): Promise<boolean> {
    const { value } = await this.storage.get({ key: PENDING_ATTEMPT_KEY });
    return value === '1';
  }

  async markPending(): Promise<void> {
    await this.storage.set({ key: PENDING_ATTEMPT_KEY, value: '1' });
  }

  async clearPending(): Promise<void> {
    await this.storage.remove({ key: PENDING_ATTEMPT_KEY });
  }
}
