/**
 * Converts an array of plain objects into RFC 4180 CSV text with spreadsheet formula escaping.
 */
export function buildCsv(rows = [], columns = null) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return columns ? `${columns.map((c) => escapeCsvCell(c.label || c.key)).join(',')}\n` : '';
  }

  const cols =
    columns ||
    Object.keys(rows[0]).map((key) => ({
      key,
      label: key,
    }));

  const headerLine = cols.map((col) => escapeCsvCell(col.label ?? col.key)).join(',');
  const dataLines = rows.map((row) =>
    cols.map((col) => escapeCsvCell(row?.[col.key] ?? '')).join(',')
  );

  return `${[headerLine, ...dataLines].join('\n')}\n`;
}

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  // Prevent CSV formula injection when opened in Excel/Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
