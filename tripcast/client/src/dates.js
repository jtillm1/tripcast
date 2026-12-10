// Dates come from the API as 'YYYY-MM-DD'. Parse them as local dates so they
// never shift by a day because of the browser's time zone.
function parse(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return parse(iso).toLocaleDateString(undefined, opts);
}

export function formatRange(start, end) {
  return start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`;
}

export function daysUntil(iso) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((parse(iso) - today) / 86400000);
}

export function tripStatus(start, end) {
  const toStart = daysUntil(start);
  const toEnd = daysUntil(end);
  if (toEnd < 0) return { label: 'Past', tone: 'muted' };
  if (toStart <= 0) return { label: 'Happening now', tone: 'live' };
  if (toStart === 1) return { label: 'Tomorrow', tone: 'soon' };
  return { label: `In ${toStart} days`, tone: toStart <= 16 ? 'soon' : 'later' };
}
