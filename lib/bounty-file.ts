// Reads a BOUNTY.json the way the money-contributed gate describes it, so a mistake in the list is caught here,
// before a submission is spent on it. Standard library only; nothing here touches the network or the clock.

export const MAX_FILE_BYTES = 16384;
export const MAX_BOUNTIES = 100;
export const MAX_ITEM_CHARS = 2048;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type Reading = { ok: true; names: string[] } | { ok: false; problem: string };

// The name one list item points at: a slug or an id. Returns null when the item is none of the accepted shapes.
export function nameOf(item: unknown): string | null {
  if (typeof item !== 'string' || item.length === 0 || item.length > MAX_ITEM_CHARS) return null;
  const text = item.trim();
  if (UUID.test(text) || SLUG.test(text)) return text;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase();
  if (host !== 'make.fun' && !host.endsWith('.make.fun')) return null;
  const parts = url.pathname.split('/').filter((part) => part.length > 0);
  if (parts.length !== 2 || (parts[0] !== 'bounty' && parts[0] !== 'c')) return null;
  return SLUG.test(parts[1]) ? parts[1] : null;
}

export function readBountyFile(bytes: Uint8Array): Reading {
  if (bytes.length > MAX_FILE_BYTES) {
    return { ok: false, problem: `the file is ${bytes.length} bytes, over the ${MAX_FILE_BYTES} byte cap` };
  }
  let doc: unknown;
  try {
    doc = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch (err) {
    return { ok: false, problem: `it is not JSON: ${(err as Error).message}` };
  }
  if (doc === null || typeof doc !== 'object' || Array.isArray(doc)) {
    return { ok: false, problem: 'it must be a JSON object' };
  }
  const fields = doc as Record<string, unknown>;
  const hasList = 'bounties' in fields;
  const hasOne = 'url' in fields;
  if (hasList && hasOne) return { ok: false, problem: 'it names both "bounties" and "url"; keep one' };
  if (!hasList && !hasOne) return { ok: false, problem: 'it names neither "bounties" nor "url"' };
  const items = hasList ? fields.bounties : [fields.url];
  if (!Array.isArray(items)) return { ok: false, problem: '"bounties" must be a list' };
  if (items.length < 1 || items.length > MAX_BOUNTIES) {
    return { ok: false, problem: `it names ${items.length} bounties; the list holds 1 to ${MAX_BOUNTIES}` };
  }
  const names: string[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const name = nameOf(items[i]);
    if (name === null) {
      const shown = JSON.stringify(items[i]);
      const hint = typeof items[i] === 'string' && /[<>{}]/.test(items[i] as string)
        ? ' (a placeholder: put the listed bounty\'s address in its place)'
        : '';
      return { ok: false, problem: `item ${i + 1} is not a make.fun bounty address, slug or id: ${shown}${hint}` };
    }
    if (!names.includes(name)) names.push(name);
  }
  return { ok: true, names };
}
