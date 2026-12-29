import PDFDocument from 'pdfkit';
import type { Order, StudioSettings } from '../../src/types/store.ts';

const PAGE = { size: 'A4' as const, margin: 48 };
const CONTENT_WIDTH = 595.28 - PAGE.margin * 2;

const inr = (value: number): string =>
  `Rs. ${Math.round(Number(value || 0)).toLocaleString('en-IN')}.00`;

export function buildOrderInvoicePdf(order: Order, settings: StudioSettings): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: PAGE.size,
        margin: PAGE.margin,
        info: {
          Title: `GST Tax Invoice ${order.id}`,
          Author: settings.businessLegalName || 'Astro Logical Solutions',
        },
      });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Verified Seller Block (omit placeholder GSTIN if blank)
      const verifiedGstin = (process.env.INVOICE_SELLER_GSTIN || settings.gstin || '').trim();
      const verifiedLegalName = (process.env.INVOICE_SELLER_LEGAL_NAME || settings.businessLegalName || '').trim();
      const verifiedAddress = (process.env.INVOICE_SELLER_ADDRESS || settings.dispatchAddress || '').trim();

      doc.font('Helvetica-Bold').fontSize(17).fillColor('#006874').text('Astro Logical(TM) Solutions', PAGE.margin, PAGE.margin);
      doc.font('Helvetica').fontSize(9).fillColor('#556066').text('Rudraksha · Gemstones · Vastu · Vaidik Consultations');
      if (verifiedLegalName) doc.text(verifiedLegalName, { width: CONTENT_WIDTH - 205 });
      if (verifiedAddress) doc.text(verifiedAddress, { width: CONTENT_WIDTH - 205 });
      if (verifiedGstin) doc.font('Helvetica-Bold').fillColor('#172126').text(`GSTIN: ${verifiedGstin}`);
      doc.font('Helvetica').fillColor('#556066').text(`${settings.supportEmail} · ${settings.supportPhone}`);

      const rightMetaX = PAGE.margin + CONTENT_WIDTH - 190;
      doc.font('Helvetica-Bold').fontSize(14).fillColor('#080D20').text('TAX INVOICE', rightMetaX, PAGE.margin, {
        width: 190,
        align: 'right',
      });
      doc.font('Helvetica').fontSize(9).fillColor('#333333');
      doc.text(`Invoice / Order No: ${order.id}`, rightMetaX, PAGE.margin + 22, { width: 190, align: 'right' });
      doc.text(`Date: ${order.placedDate}`, { width: 190, align: 'right' });
      doc.text(`Order Status: ${order.status}`, { width: 190, align: 'right' });
      doc.text(`Payment: ${order.paymentMethod} (${order.paymentStatus})`, { width: 190, align: 'right' });

      const ruleY = Math.max(doc.y, PAGE.margin + 88) + 8;
      doc.moveTo(PAGE.margin, ruleY).lineTo(PAGE.margin + CONTENT_WIDTH, ruleY).strokeColor('#d0d7e5').stroke();

      // Parties
      const partyTop = ruleY + 14;
      doc.font('Helvetica-Bold').fontSize(9).fillColor('#006874').text('BILLED & DELIVERED TO', PAGE.margin, partyTop);
      doc.font('Helvetica').fontSize(9).fillColor('#172126');
      doc.text(order.customerName, PAGE.margin, partyTop + 14, { width: 250 });
      doc.text(`Phone: ${order.customerPhone}`, { width: 250 });
      if (order.customerEmail) doc.text(`Email: ${order.customerEmail}`, { width: 250 });
      doc.text(order.shippingAddressText, { width: 250 });

      doc.font('Helvetica-Bold').fontSize(9).fillColor('#006874').text('DISPATCH & LAB AUTHENTICATION', rightMetaX - 40, partyTop, {
        width: 230,
        align: 'right',
      });
      doc.font('Helvetica').fontSize(9).fillColor('#172126');
      doc.text(`Courier: ${order.courierName}`, rightMetaX - 40, partyTop + 14, { width: 230, align: 'right' });
      doc.text(`AWB / Tracking: ${order.awb}`, { width: 230, align: 'right' });
      doc.text(`PIN: ${order.pincode} (${order.destination})`, { width: 230, align: 'right' });
      doc.text(`Txn Ref: ${order.transactionId}`, { width: 230, align: 'right' });
      if (order.labCert) doc.text(`Certificate: ${order.labCert}`, { width: 230, align: 'right' });

      // Line items table
      let tableY = Math.max(doc.y, partyTop + 82) + 18;
      const drawTableHead = (y: number) => {
        doc.rect(PAGE.margin, y, CONTENT_WIDTH, 22).fill('#EAFBFC');
        doc.fillColor('#00363D').font('Helvetica-Bold').fontSize(8.5);
        doc.text('ITEM / VARIANT / SKU', PAGE.margin + 8, y + 7, { width: 255 });
        doc.text('QTY', PAGE.margin + 275, y + 7, { width: 35, align: 'right' });
        doc.text('RATE', PAGE.margin + 320, y + 7, { width: 80, align: 'right' });
        doc.text('AMOUNT', PAGE.margin + 408, y + 7, { width: 82, align: 'right' });
        return y + 28;
      };

      tableY = drawTableHead(tableY);
      for (const item of order.items) {
        if (tableY > 710) {
          doc.addPage();
          tableY = drawTableHead(PAGE.margin);
        }
        const label = `${item.name} — ${item.variantLabel} (SKU: ${item.sku})${
          item.customNotes ? `\nNote: ${item.customNotes}` : ''
        }`;
        doc.font('Helvetica').fontSize(9).fillColor('#172126');
        doc.text(label, PAGE.margin + 8, tableY, { width: 255 });
        const rowH = Math.max(doc.heightOfString(label, { width: 255 }), 14);
        doc.text(String(item.quantity), PAGE.margin + 275, tableY, { width: 35, align: 'right' });
        doc.text(inr(item.unitPrice), PAGE.margin + 320, tableY, { width: 80, align: 'right' });
        doc.text(inr(item.unitPrice * item.quantity), PAGE.margin + 408, tableY, { width: 82, align: 'right' });
        tableY += rowH + 8;
        doc.moveTo(PAGE.margin, tableY - 4).lineTo(PAGE.margin + CONTENT_WIDTH, tableY - 4).strokeColor('#eef2f6').stroke();
      }

      // Totals & Tax Split
      const summaryLeft = PAGE.margin + CONTENT_WIDTH - 235;
      let sy = tableY + 12;
      const taxRows: [string, string][] = [
        ['Items Subtotal', inr(order.subtotal)],
      ];
      if (order.couponDiscount > 0) {
        taxRows.push([`Coupon (${order.couponCode || 'PROMO'})`, `- ${inr(order.couponDiscount)}`]);
      }
      if (order.firstSignInDiscount > 0) {
        taxRows.push(['First Sign-In Discount (5%)', `- ${inr(order.firstSignInDiscount)}`]);
      }
      taxRows.push(['Shipping Fee', order.shippingFee === 0 ? 'FREE' : inr(order.shippingFee)]);
      if (order.codFee > 0) {
        taxRows.push(['COD Handling Charge', inr(order.codFee)]);
      }
      if (order.cgstAmount > 0 || order.sgstAmount > 0) {
        taxRows.push(['Included CGST', inr(order.cgstAmount)]);
        taxRows.push(['Included SGST', inr(order.sgstAmount)]);
      } else {
        taxRows.push(['Included IGST', inr(order.igstAmount || order.gstAmount)]);
      }

      doc.font('Helvetica').fontSize(9).fillColor('#333333');
      for (const [label, val] of taxRows) {
        doc.text(label, summaryLeft, sy, { width: 135 });
        doc.text(val, summaryLeft + 135, sy, { width: 100, align: 'right' });
        sy += 15;
      }

      sy += 4;
      doc.moveTo(summaryLeft, sy).lineTo(PAGE.margin + CONTENT_WIDTH, sy).strokeColor('#006874').stroke();
      sy += 8;
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#006874');
      doc.text('GRAND TOTAL', summaryLeft, sy, { width: 135 });
      doc.text(inr(order.amount), summaryLeft + 135, sy, { width: 100, align: 'right' });

      // Legal footer note
      doc.font('Helvetica').fontSize(8).fillColor('#68777D').text(
        `This is a computer-generated GST tax invoice issued for ${order.id}. Amounts include applicable GST as configured by Astro Logical(TM) Solutions. For support contact ${settings.supportEmail}.`,
        PAGE.margin,
        762,
        { width: CONTENT_WIDTH, align: 'center' }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
