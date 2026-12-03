export function formatDate(value, options = { dateStyle: 'medium', timeStyle: 'short' }) {
  return value ? new Intl.DateTimeFormat('en-PH', options).format(new Date(value)) : '—'
}
