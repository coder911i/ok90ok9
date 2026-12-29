import PDFDocument from 'pdfkit';

export interface KundaliPdfPayload {
  name: string;
  gender: string;
  dob: string;
  tob: string;
  place: string;
  lat: number;
  lon: number;
  ayanamsa: number;
  lagnaIndex: number;
  lagnaName: string;
  lagnaDeg: number;
  moonName: string;
  sunName: string;
  nakshatra: string;
  pada: number;
  mulank: number;
  bhagyank: number;
  planets: Array<{
    code: string;
    name: string;
    rashi: string;
    degreeInRashi: number;
    house: number;
    nakshatra: string;
    pada: number;
  }>;
}

const NORTH_ANCHORS: Record<number, { rx: number; ry: number; px: number; py: number }> = {
  1: { rx: 0.5, ry: 0.34, px: 0.5, py: 0.21 },
  2: { rx: 0.25, ry: 0.14, px: 0.25, py: 0.08 },
  3: { rx: 0.14, ry: 0.25, px: 0.08, py: 0.25 },
  4: { rx: 0.34, ry: 0.5, px: 0.21, py: 0.5 },
  5: { rx: 0.14, ry: 0.75, px: 0.08, py: 0.75 },
  6: { rx: 0.25, ry: 0.86, px: 0.25, py: 0.93 },
  7: { rx: 0.5, ry: 0.66, px: 0.5, py: 0.79 },
  8: { rx: 0.75, ry: 0.86, px: 0.75, py: 0.93 },
  9: { rx: 0.86, ry: 0.75, px: 0.92, py: 0.75 },
  10: { rx: 0.66, ry: 0.5, px: 0.79, py: 0.5 },
  11: { rx: 0.86, ry: 0.25, px: 0.92, py: 0.25 },
  12: { rx: 0.75, ry: 0.14, px: 0.75, py: 0.08 },
};

export function buildKundaliPdf(payload: KundaliPdfPayload): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 44,
        info: {
          Title: `Janma Kundali - ${payload.name}`,
          Author: 'Astro Logical Solutions',
        },
      });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const pageW = 595.28;
      const contentW = pageW - 88;

      // Header band
      doc.rect(0, 0, pageW, 82).fill('#080D20');
      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#FFD66B')
        .text('Astro Logical(TM) Solutions', 44, 24);
      doc
        .font('Helvetica')
        .fontSize(10.5)
        .fillColor('#E2E8F0')
        .text('Vedic Janma Kundali Summary · Lahiri (Chitrapaksha) Ayanamsa', 44, 50);

      // Birth details box
      const metaY = 100;
      doc.roundedRect(44, metaY, contentW, 82, 8).fillAndStroke('#F7FAFB', '#D9E4EB');
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#006874').text('BIRTH DETAILS', 58, metaY + 12);
      doc.font('Helvetica').fontSize(9.5).fillColor('#172126');
      doc.text(`Name: ${payload.name}`, 58, metaY + 29);
      doc.text(`Gender: ${payload.gender}`, 58, metaY + 45);
      doc.text(`Date of Birth: ${payload.dob}`, 58, metaY + 61);

      doc.text(`Time of Birth: ${payload.tob} IST`, 245, metaY + 29);
      doc.text(`Place: ${payload.place}`, 245, metaY + 45);
      doc.text(`Coordinates: ${payload.lat.toFixed(4)} N, ${payload.lon.toFixed(4)} E`, 245, metaY + 61);

      doc.font('Helvetica-Bold').fillColor('#7A5612');
      doc.text(`Ayanamsa: ${payload.ayanamsa.toFixed(2)} deg`, 430, metaY + 29, { width: 110, align: 'right' });
      doc.text(`Mulank: ${payload.mulank}`, 430, metaY + 45, { width: 110, align: 'right' });
      doc.text(`Bhagyank: ${payload.bhagyank}`, 430, metaY + 61, { width: 110, align: 'right' });

      // Key Summary Strip
      const sumY = 196;
      const cards = [
        { label: 'LAGNA (ASC)', val: `${payload.lagnaName} (${payload.lagnaDeg.toFixed(1)} deg)` },
        { label: 'MOON SIGN (RASHI)', val: payload.moonName },
        { label: 'SUN SIGN', val: payload.sunName },
        { label: 'NAKSHATRA', val: `${payload.nakshatra.replace(/\s*\([^)]*\)/g, '')} (Pada ${payload.pada})` },
      ];
      const cardW = (contentW - 18) / 4;
      cards.forEach((c, idx) => {
        const x = 44 + idx * (cardW + 6);
        doc.roundedRect(x, sumY, cardW, 46, 6).fillAndStroke('#FFFBF2', '#D8B45B');
        doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#7A5612').text(c.label, x + 6, sumY + 9, { width: cardW - 12, align: 'center' });
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#172126').text(c.val, x + 6, sumY + 23, { width: cardW - 12, align: 'center' });
      });

      // Vector North Indian Diamond Kundali Chart
      const chartSize = 230;
      const chartX = (pageW - chartSize) / 2;
      const chartY = 262;
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#080D20').text('Lagna Kundali (North Indian Chart)', 44, chartY - 14, { width: contentW, align: 'center' });

      doc.rect(chartX, chartY + 6, chartSize, chartSize).fillAndStroke('#FFFBF2', '#B38632');
      doc.lineWidth(1.2).strokeColor('#B38632');
      doc.moveTo(chartX, chartY + 6).lineTo(chartX + chartSize, chartY + 6 + chartSize).stroke();
      doc.moveTo(chartX + chartSize, chartY + 6).lineTo(chartX, chartY + 6 + chartSize).stroke();
      doc
        .polygon(
          [chartX + chartSize / 2, chartY + 6],
          [chartX + chartSize, chartY + 6 + chartSize / 2],
          [chartX + chartSize / 2, chartY + 6 + chartSize],
          [chartX, chartY + 6 + chartSize / 2]
        )
        .stroke();

      const houseMap: Record<number, string[]> = {};
      for (let h = 1; h <= 12; h++) houseMap[h] = [];
      for (const p of payload.planets) {
        if (!houseMap[p.house]) houseMap[p.house] = [];
        houseMap[p.house].push(p.code);
      }

      for (let h = 1; h <= 12; h++) {
        const a = NORTH_ANCHORS[h];
        const rashiNum = ((payload.lagnaIndex + h - 1) % 12) + 1;
        const rx = chartX + a.rx * chartSize - 12;
        const ry = chartY + 6 + a.ry * chartSize - 6;
        doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#7A5612').text(String(rashiNum), rx, ry, { width: 24, align: 'center' });

        const list = houseMap[h] || [];
        if (list.length > 0) {
          const px = chartX + a.px * chartSize - 28;
          const py = chartY + 6 + a.py * chartSize - 5;
          doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#172126').text(list.join(' '), px, py, { width: 56, align: 'center' });
        }
        if (h === 1) {
          const px = chartX + a.px * chartSize - 18;
          const py = chartY + 6 + a.py * chartSize - 18;
          doc.font('Helvetica-Bold').fontSize(7).fillColor('#006874').text('ASC', px, py, { width: 36, align: 'center' });
        }
      }

      // Planetary Positions Table
      let tblY = chartY + chartSize + 30;
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#080D20').text('Planetary Positions (Sidereal Lahiri)', 44, tblY);
      tblY += 18;

      const cols = [
        { label: 'Planet', x: 44, w: 125 },
        { label: 'Sign (Rashi)', x: 169, w: 105 },
        { label: 'Degree', x: 274, w: 62 },
        { label: 'House', x: 336, w: 50 },
        { label: 'Nakshatra', x: 386, w: 125 },
        { label: 'Pada', x: 511, w: 40 },
      ];

      doc.rect(44, tblY, contentW, 22).fill('#080D20');
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#FFD66B');
      cols.forEach((c) => doc.text(c.label, c.x + 6, tblY + 7, { width: c.w - 8 }));
      tblY += 22;

      payload.planets.forEach((p, idx) => {
        if (idx % 2 === 1) {
          doc.rect(44, tblY, contentW, 20).fill('#F7FAFB');
        }
        doc.font('Helvetica').fontSize(8.5).fillColor('#172126');
        const cleanNak = p.nakshatra.replace(/\s*\([^)]*\)/g, '');
        doc.text(`${p.code} · ${p.name}`, cols[0].x + 6, tblY + 6, { width: cols[0].w - 8 });
        doc.text(p.rashi, cols[1].x + 6, tblY + 6, { width: cols[1].w - 8 });
        doc.text(`${p.degreeInRashi.toFixed(2)} deg`, cols[2].x + 6, tblY + 6, { width: cols[2].w - 8 });
        doc.text(String(p.house), cols[3].x + 6, tblY + 6, { width: cols[3].w - 8 });
        doc.text(cleanNak, cols[4].x + 6, tblY + 6, { width: cols[4].w - 8 });
        doc.text(String(p.pada), cols[5].x + 6, tblY + 6, { width: cols[5].w - 8 });
        tblY += 20;
      });

      // Footer & Honest Disclaimer
      doc.moveTo(44, tblY + 12).lineTo(pageW - 44, tblY + 12).strokeColor('#D9E4EB').stroke();
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#556066')
        .text(
          'Disclaimer: This Janma Kundali summary uses standard Lahiri (Chitrapaksha) Ayanamsa calculations for preliminary educational guidance. For detailed Dasha, divisional charts (Varga), and personalized consultation, connect with Astro Logical Solutions.',
          44,
          tblY + 20,
          { width: contentW, align: 'center' }
        );
      doc
        .font('Helvetica-Bold')
        .fontSize(8)
        .fillColor('#006874')
        .text('https://astrologicalsolutions.in · Pure Nepal-Sourced Rudraksha & Vedic Guidance', 44, tblY + 46, {
          width: contentW,
          align: 'center',
        });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
