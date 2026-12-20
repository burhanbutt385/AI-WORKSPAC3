import { jsPDF } from 'jspdf';

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function exportSummaryToPdf(title, summaryObj = {}, rows = []) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(title, 14, 18);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 25);

  let y = 35;
  doc.setFontSize(12);
  doc.text('Key Metrics', 14, y);
  y += 7;
  doc.setFontSize(10);
  for (const [k, v] of Object.entries(summaryObj)) {
    doc.text(`${k}: ${v}`, 16, y);
    y += 6;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  }

  if (rows.length > 0) {
    y += 6;
    doc.setFontSize(12);
    doc.text('Details', 14, y);
    y += 7;
    doc.setFontSize(9);
    for (const row of rows.slice(0, 30)) {
      const line = Object.entries(row)
        .slice(0, 4)
        .map(([k, v]) => `${k}: ${v ?? '-'}`)
        .join(' | ');
      doc.text(line.slice(0, 95), 14, y);
      y += 6;
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    }
  }

  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
}
