export function isConfiguredGoogleMapsKey(apiKey: string): boolean {
  const trimmed = (apiKey || '').trim();
  if (!trimmed) return false;
  if (/MY_GOOGLE_MAPS|YOUR_|PLACEHOLDER|EXAMPLE|REPLACE_ME|DUMMY/i.test(trimmed)) {
    return false;
  }
  return /^AIza[0-9A-Za-z_-]{20,}$/.test(trimmed);
}
