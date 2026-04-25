import { ArrowLeft, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import Loading from "../components/Loading";
import Receipt from "../components/Receipt";
import { downloadReceiptPdf } from "../services/receiptPdf";

const SaleDetails = () => {
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/sales/${id}`)
      .then(({ data }) => setSale(data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading label="Loading receipt" />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950" to="/sales">
          <ArrowLeft className="h-4 w-4" />
          Back to sales
        </Link>
        <button className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 font-semibold text-white hover:bg-slate-700" onClick={() => window.print()} type="button">
          <Printer className="h-4 w-4" />
          Print
        </button>
      </div>
      <Receipt sale={sale} />
      <button className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-[#663224]" onClick={() => downloadReceiptPdf(sale)} type="button">
        Download PDF receipt
      </button>
    </div>
  );
};

export default SaleDetails;
