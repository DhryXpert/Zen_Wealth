const InfoCard = ({ icon, label, value, color }) => {
  return (
    <div className="flex items-center gap-5 bg-[var(--surface-card)] p-6 rounded-2xl shadow-sm border border-[var(--border-default)]">
      <div
        className={`w-14 h-14 shrink-0 flex items-center justify-center text-[26px] text-white ${color} rounded-full shadow-lg`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h6 className="text-sm text-[var(--text-muted)] mb-1">{label}</h6>
        <span className="text-[22px] font-semibold text-[var(--text-main)] truncate block">
          {value}
        </span>
      </div>
    </div>
  );
};

export default InfoCard;
