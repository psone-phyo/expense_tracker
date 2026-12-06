/**
 * Create the row id on the device, not in the database.
 * Then a record has its id even while offline, and retrying an
 * upload can never create a duplicate row.
 *
 * crypto.randomUUID() only exists on HTTPS / localhost, so fall back to
 * getRandomValues when testing on a phone over http://192.168.x.x.
 */
export function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()

  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40 // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80 // variant
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
