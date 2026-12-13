import type * as React from 'react';

// P1 (audit 6.8): Tajik numbers must start with +992, not the +7 mask the
// legacy site showed. The mask is progressive: it formats whatever digits the
// visitor has typed so far, so the field never jumps from empty to a full
// template, and it is idempotent (formatting a formatted value is a no-op).
//
// Tajik national numbers are 9 digits: 2-digit operator/city code, 3-digit
// exchange, 2+2 subscriber digits — displayed as +992 (37) 233-14-15.

export const TJ_PHONE_LENGTH = 9;

/** Digits of the national number, with a leading 992 country code dropped. */
export function tjPhoneDigits(raw: string): string {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('992')) digits = digits.slice(3);
  // A number pasted with a leading trunk 8 (8 992 ...) keeps only the national part.
  return digits.slice(0, TJ_PHONE_LENGTH);
}

/** Progressive display mask: +992 (37) 233-14-15. */
export function formatTjPhone(raw: string): string {
  const digits = tjPhoneDigits(raw);
  if (!digits) return '';
  let out = `+992 (${digits.slice(0, 2)}`;
  if (digits.length > 2) out += `) ${digits.slice(2, 5)}`;
  if (digits.length > 5) out += `-${digits.slice(5, 7)}`;
  if (digits.length > 7) out += `-${digits.slice(7, 9)}`;
  return out;
}

/** True when all 9 national digits are present. */
export function isTjPhoneComplete(raw: string): boolean {
  return tjPhoneDigits(raw).length === TJ_PHONE_LENGTH;
}

/** Format handler for a controlled <input>. */
export function onTjPhoneChange(
  e: React.ChangeEvent<HTMLInputElement>,
  set: (value: string) => void
) {
  set(formatTjPhone(e.target.value));
}

/** Format handler for an uncontrolled <input> submitted through FormData. */
export function maskTjPhoneInput(e: React.FormEvent<HTMLInputElement>) {
  const el = e.currentTarget;
  const next = formatTjPhone(el.value);
  if (el.value !== next) el.value = next;
}
