import { Inbox } from "lucide-react";

const EmptyState = ({ title, message }) => (
  <div className="flex min-h-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white px-6 text-center">
    <Inbox className="mb-3 h-8 w-8 text-slate-400" />
    <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
  </div>
);

export default EmptyState;
