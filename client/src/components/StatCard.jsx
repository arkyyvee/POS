const StatCard = ({ icon: Icon, label, value, tone = "brand" }) => {
  const toneClass = {
    brand: "bg-teal-50 text-brand",
    coral: "bg-rose-50 text-coral",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-sky-50 text-sky-700"
  }[tone];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`rounded-lg p-3 ${toneClass}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
