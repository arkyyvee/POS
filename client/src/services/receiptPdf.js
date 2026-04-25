import api from "./api";

export const downloadReceiptPdf = async (sale) => {
  const { data } = await api.get(`/sales/${sale._id}/receipt.pdf`, {
    responseType: "blob"
  });

  const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sale.receiptNumber || "beanpos-receipt"}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
