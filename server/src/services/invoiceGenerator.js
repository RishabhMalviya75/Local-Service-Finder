import PDFDocument from 'pdfkit';

export function generateInvoicePDF(booking, customer, provider, category, payment) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Header
      doc.fillColor('#2563eb').fontSize(22).text('LOCAL SERVICE FINDER', 50, 45);
      doc.fillColor('#475569').fontSize(10).text('Hyperlocal Service Marketplace', 50, 72);
      doc.fillColor('#000000').fontSize(16).text('TAX INVOICE', 400, 45, { align: 'right' });
      doc.fontSize(9).text(`Invoice No: INV-${booking.id.toUpperCase()}`, 400, 65, { align: 'right' });
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 400, 78, { align: 'right' });

      doc.moveTo(50, 100).lineTo(550, 100).strokeColor('#e2e8f0').stroke();

      // Billed To & Service Provider
      doc.fontSize(10).fillColor('#1e293b').text('Billed To (Customer):', 50, 115, { underline: true });
      doc.fontSize(9).fillColor('#475569')
        .text(`Name: ${customer ? customer.full_name : 'Customer'}`)
        .text(`Email: ${customer ? customer.email : '-'}`)
        .text(`Address: ${booking.address_line || 'Service Location'}`);

      doc.fontSize(10).fillColor('#1e293b').text('Service Provider:', 300, 115, { underline: true });
      doc.fontSize(9).fillColor('#475569')
        .text(`Name: ${provider ? provider.full_name : 'Verified Professional'}`)
        .text(`Bio: ${provider ? provider.bio : 'Local Professional'}`)
        .text(`Status: Verified Badge ✓`);

      doc.moveTo(50, 185).lineTo(550, 185).strokeColor('#e2e8f0').stroke();

      // Itemized Table
      let tableTop = 200;
      doc.fontSize(10).fillColor('#1e293b');
      doc.text('Item Description', 50, tableTop);
      doc.text('Base Price', 280, tableTop, { width: 90, align: 'right' });
      doc.text('Surge', 370, tableTop, { width: 80, align: 'right' });
      doc.text('Amount ($)', 460, tableTop, { width: 90, align: 'right' });

      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).strokeColor('#cbd5e1').stroke();

      let itemTop = tableTop + 25;
      doc.fontSize(9).fillColor('#334155');
      doc.text(category ? category.name : 'Service Fee', 50, itemTop);
      doc.text(`$${booking.base_price.toFixed(2)}`, 280, itemTop, { width: 90, align: 'right' });
      doc.text(`${booking.surge_multiplier}x`, 370, itemTop, { width: 80, align: 'right' });
      doc.text(`$${booking.final_price.toFixed(2)}`, 460, itemTop, { width: 90, align: 'right' });

      doc.moveTo(50, itemTop + 20).lineTo(550, itemTop + 20).strokeColor('#e2e8f0').stroke();

      // Calculation Breakdown
      const subtotal = booking.final_price;
      const taxRate = 18.0; // 18% GST/VAT standard
      const taxAmount = (subtotal * (taxRate / 100));
      const totalAmount = subtotal + taxAmount;

      let summaryTop = itemTop + 35;
      doc.fontSize(9).fillColor('#475569');
      doc.text('Subtotal:', 350, summaryTop, { width: 100, align: 'right' });
      doc.text(`$${subtotal.toFixed(2)}`, 460, summaryTop, { width: 90, align: 'right' });

      doc.text(`GST/VAT (${taxRate}%):`, 350, summaryTop + 15, { width: 100, align: 'right' });
      doc.text(`$${taxAmount.toFixed(2)}`, 460, summaryTop + 15, { width: 90, align: 'right' });

      doc.fontSize(11).fillColor('#0f172a').text('Total Paid:', 350, summaryTop + 35, { width: 100, align: 'right' });
      doc.fontSize(11).fillColor('#2563eb').text(`$${totalAmount.toFixed(2)}`, 460, summaryTop + 35, { width: 90, align: 'right' });

      // Footer
      doc.fontSize(8).fillColor('#94a3b8').text('Thank you for using Local Service Finder! This is a computer generated invoice.', 50, 450, { align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
