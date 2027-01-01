import { cashReportRows, type CashReport } from './cashReport';

const escapeXml = (value: string) => value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function downloadCashSpreadsheet(report: CashReport) {
  const { strToU8, zipSync } = await import('fflate');
  const sheet = cashReportRows(report).map((row, index) => `<row r="${index + 1}">${row.map((value) =>
    typeof value === 'number' ? `<c><v>${value}</v></c>`
      : `<c t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`).join('')}</row>`).join('');
  const main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const packageRelationships = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const parts = {
    '[Content_Types].xml': `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/worksheets/report.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    </Types>`,
    '_rels/.rels': `<Relationships xmlns="${packageRelationships}"><Relationship Id="workbook" Type="${relationships}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `<workbook xmlns="${main}" xmlns:r="${relationships}"><sheets><sheet name="Cash report" sheetId="1" r:id="report"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${packageRelationships}"><Relationship Id="report" Type="${relationships}/worksheet" Target="worksheets/report.xml"/></Relationships>`,
    'xl/worksheets/report.xml': `<worksheet xmlns="${main}"><cols><col min="1" max="3" width="21" customWidth="1"/><col min="4" max="4" width="50" customWidth="1"/><col min="5" max="5" width="20" customWidth="1"/></cols><sheetData>${sheet}</sheetData></worksheet>`,
  };
  const bytes = zipSync(Object.fromEntries(Object.entries(parts).map(([path, xml]) => [path, strToU8(xml)])));
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `homies-cash-${report.from}.xlsx`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadCashPdf(report: CashReport) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF();
  pdf.setFontSize(11);
  let y = 18;
  const money = new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = cashReportRows(report);
  for (const [i, row] of rows.entries()) {
    const lines: string[] = pdf.splitTextToSize(row.map((cell) => typeof cell === 'number' ? money.format(cell) : cell).join('  |  '), 176);
    pdf.setFont('helvetica', i < 6 ? 'bold' : 'normal');
    for (const line of lines) {
      if (y > 280) { pdf.addPage(); y = 18; }
      pdf.text(line, 17, y);
      y += 5;
    }
    y += 2;
  }
  pdf.save(`homies-cash-${report.from}.pdf`);
}
