import { describe, expect, it } from 'vitest';

import { InvoiceAttemptStore, PreferencesStorage } from './invoice-attempt';

class MemoryPreferences implements PreferencesStorage {
  private readonly values = new Map<string, string>();

  async get({ key }: { key: string }): Promise<{ value: string | null }> {
    return { value: this.values.get(key) ?? null };
  }

  async set({ key, value }: { key: string; value: string }): Promise<void> {
    this.values.set(key, value);
  }

  async remove({ key }: { key: string }): Promise<void> {
    this.values.delete(key);
  }
}

describe('InvoiceAttemptStore', () => {
  it('preserves an uncertain attempt across store recreation until explicitly cleared', async () => {
    const storage = new MemoryPreferences();
    await new InvoiceAttemptStore(storage).markPending();

    const reopenedStore = new InvoiceAttemptStore(storage);
    expect(await reopenedStore.hasPending()).toBe(true);

    await reopenedStore.clearPending();
    expect(await new InvoiceAttemptStore(storage).hasPending()).toBe(false);
  });
});
