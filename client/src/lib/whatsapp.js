/** Normalises a phone number to wa.me format (digits only incl. country code, defaulting to India). */
export function waNumber(raw = '') {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) digits = `91${digits.slice(1)}`;
  return digits;
}

/** Builds a https://wa.me link with a prefilled, URL-encoded message. */
export function waLink(number, message = '') {
  const n = waNumber(number);
  if (!n) return '';
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export const serviceMessage = (serviceTitle) =>
  `Namaste Pandit Ji, I would like to book "${serviceTitle}". Please share the details and available dates.`;
