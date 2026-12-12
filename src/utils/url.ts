/**
 * Small helpers for the resource links stored on learning topics.
 *
 * Only http(s) links are ever rendered, so a crafted backup cannot inject a
 * `javascript:` URL into the page.
 */

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Turns user input such as `developer.mozilla.org` into a valid https URL.
 * Returns the trimmed input unchanged when it cannot be parsed, so the form
 * can show a validation error instead of silently storing garbage.
 */
export function normalizeHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '') {
    return '';
  }

  const withProtocol = /^[a-z][a-z\d+.-]*:/i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  return isSafeHttpUrl(withProtocol) ? withProtocol : trimmed;
}
