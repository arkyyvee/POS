const peso = (value) => `PHP ${Number(value || 0).toFixed(2)}`;

const escapePdfText = (value) =>
  String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");

const receiptLines = (sale) => {
  const lines = [
    "BeanPOS",
    "Fresh cups. Smooth checkout.",
    `Date: ${new Date(sale.createdAt).toLocaleString("en-PH")}`,
    `Order: ${sale.receiptNumber}`,
    `Type: ${sale.orderType || "Dine-in"}`,
    `Payment: ${sale.paymentMethod}`,
    " ",
    "Items"
  ];

  sale.items.forEach((item) => {
    lines.push(`${item.quantity} x ${item.name} @ ${peso(item.price)} = ${peso(item.lineTotal)}`);
  });

  lines.push(
    " ",
    `Subtotal: ${peso(sale.subtotal)}`,
    `Discount: ${peso(sale.discount)}`,
    `Tax: ${peso(sale.tax)}`,
    `Total: ${peso(sale.total)}`,
    `Amount paid: ${peso(sale.amountPaid)}`,
    `Change: ${peso(sale.change)}`,
    " ",
    "Thank you for visiting BeanPOS Cafe!"
  );

  return lines;
};

export const createReceiptPdfBuffer = (sale) => {
  const stream = [
    "BT",
    "/F1 18 Tf",
    "72 760 Td",
    `(BeanPOS Receipt) Tj`,
    "/F1 11 Tf",
    "0 -28 Td",
    ...receiptLines(sale).map((line) => `(${escapePdfText(line)}) Tj 0 -16 Td`),
    "ET"
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf);
};
