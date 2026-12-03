/** Normalises an Indian/international phone number into wa.me format (digits only, with country code). */
export function toWhatsAppNumber(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) digits = `91${digits.slice(1)}`;
  return digits;
}
