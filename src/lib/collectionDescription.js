// Supabase copy may include quotes from a pasted string, sometimes only at one end.
export function cleanCollectionDescription(value) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^["“]+|["”]+$/gu, '').trim()
    .replace(/^['‘](.*)['’]$/su, '$1').trim().replace(/\s+/gu, ' ');
}
