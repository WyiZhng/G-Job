import type { CustomInformation } from '../shared/types.ts';

/** Normalize a user-provided custom field name and a page label for exact matching. */
export function normalizeCustomFieldKey(value: string): string {
  return value
    .replace(/[\s*＊:：?？!！,，。．.()[\]【】]/g, '')
    .toLowerCase();
}

/** Find an explicitly configured custom value; partial matches are intentionally rejected. */
export function findCustomInformation(
  identifiers: string[],
  records: CustomInformation[]
): CustomInformation | undefined {
  const recordMap = new Map(
    records
      .map(record => [normalizeCustomFieldKey(record.name), record] as const)
      .filter(([key]) => Boolean(key))
  );

  for (const identifier of identifiers) {
    const key = normalizeCustomFieldKey(identifier);
    if (!key) continue;
    const match = recordMap.get(key);
    if (match) return match;
  }
  return undefined;
}
