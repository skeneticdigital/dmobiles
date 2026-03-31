import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export const numberToWords = (num: number): string => {
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const numStr = num.toString();
  if (numStr.length > 9) return 'overflow';
  const n = ('000000000' + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (Number(n[1]) != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (Number(n[2]) != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (Number(n[3]) != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (Number(n[4]) != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (Number(n[5]) != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Only ' : '';
  return str;
};

export const generateBillPDF = (bill: any, barcodeImage?: string, qrCodeImage?: string, settings?: any) => {
  const doc = new jsPDF();
  const totalAmount = bill.billType === 'Sales' ? (Number(bill.quantity) * Number(bill.unitPrice)) : bill.repairCharge;
  
  const shopName = settings?.shopName || 'D mobiles';
  const tagline = settings?.tagline || 'All Brand Mobiles Sale & Service';
  const address = settings?.address || '';
  const phone = settings?.contact || '';
  const gstin = settings?.gstin || '';
  const footerText = settings?.footerNote || 'Thank You - Visit Again';
  const logoUrl = settings?.logoUrl || '';

  // Red Header
  doc.setFillColor(220, 38, 38); // Red 600
  doc.rect(10, 10, 190, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  
  // Logo if exists
  if (logoUrl) {
    try {
      doc.addImage(logoUrl, 'PNG', 15, 12, 25, 25);
    } catch (e) {
      console.error("PDF Logo error:", e);
    }
  }

  const textStartX = logoUrl ? 110 : 105;

  doc.setFontSize(8);
  doc.text(tagline.toUpperCase(), textStartX, 16, { align: 'center' });
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bolditalic');
  doc.text(shopName, textStartX, 26, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(address, textStartX, 32, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text(`Contact: ${phone}`, textStartX, 36, { align: 'center' });
  
  doc.setFontSize(7);
  doc.text(`GSTIN : ${gstin}`, 195, 16, { align: 'right' });
  doc.text('ORIGINAL', 195, 20, { align: 'right' });

  // Outer Border for content
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.5);
  doc.rect(10, 40, 190, 245);

  // Customer Details Section
  doc.line(10, 65, 200, 65);
  doc.line(105, 40, 105, 65);

  doc.setTextColor(0);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Customer Name:', 15, 47);
  doc.text('Billing Address:', 15, 53);
  doc.text('Bill No:', 110, 47);
  doc.text('Date:', 110, 53);
  doc.text('Contact No:', 110, 59);

  doc.setFont('helvetica', 'normal');
  doc.text(bill.customerName, 45, 47);
  doc.text(bill.address || 'N/A', 45, 53, { maxWidth: 55 });
  doc.setTextColor(220, 38, 38);
  doc.text(`#${bill.billId}`, 130, 47);
  doc.setTextColor(0);
  doc.text(format(new Date(bill.createdAt), 'dd/MM/yyyy'), 130, 53);
  doc.text(bill.phoneNumber, 130, 59);

  // Table
  autoTable(doc, {
    startY: 65,
    margin: { left: 10, right: 10 },
    head: [['S.No', 'Item Code', 'Description', 'Price', 'Qty', 'Total']],
    body: [
      [
        '1',
        bill.billType === 'Sales' ? 'PROD-001' : 'SERV-001',
        bill.billType === 'Sales' ? bill.productName : `${bill.mobileBrand} ${bill.mobileModel}\nFault: ${bill.faultDescription}`,
        `Rs.${bill.billType === 'Sales' ? bill.unitPrice : bill.repairCharge}`,
        bill.quantity || 1,
        `Rs.${totalAmount}`
      ]
    ],
    theme: 'grid',
    headStyles: { fillColor: [254, 242, 242], textColor: [0, 0, 0], lineColor: [220, 38, 38], lineWidth: 0.2 },
    styles: { fontSize: 8, cellPadding: 3, lineColor: [220, 38, 38], lineWidth: 0.2 },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { cellWidth: 20 },
      3: { halign: 'right', cellWidth: 25 },
      4: { halign: 'center', cellWidth: 15 },
      5: { halign: 'right', cellWidth: 30 },
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY || 100;

  // Totals Section
  doc.setFont('helvetica', 'bold');
  doc.text('Total Amount:', 140, finalY + 10);
  doc.text(`Rs. ${totalAmount}`, 195, finalY + 10, { align: 'right' });
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text(`Rupees: ${numberToWords(totalAmount)}`, 15, finalY + 20);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`Paid: Rs. ${bill.paidAmount}`, 195, finalY + 20, { align: 'right' });
  doc.setTextColor(220, 38, 38);
  doc.text(`Balance: Rs. ${bill.pendingAmount}`, 195, finalY + 25, { align: 'right' });
  doc.setTextColor(0);

  doc.setFontSize(10);
  doc.setTextColor(150);
  doc.text(footerText, 105, 275, { align: 'center' });
  doc.setFontSize(7);
  doc.text('E.&O.E.', 105, 280, { align: 'center' });

  // Barcode and QR at the absolute end
  if (barcodeImage && qrCodeImage) {
    doc.addImage(barcodeImage, 'PNG', 75, 282, 35, 8);
    doc.addImage(qrCodeImage, 'PNG', 115, 281, 10, 10);
  } else if (barcodeImage) {
    doc.addImage(barcodeImage, 'PNG', 85, 282, 40, 8);
  }

  doc.save(`Bill_${bill.billId}.pdf`);
};
