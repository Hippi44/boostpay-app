/** Склеивает классы, отбрасывая пустые значения. */
export const cn = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter(Boolean).join(' ');
