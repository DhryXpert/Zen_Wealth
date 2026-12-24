const CustomLegend = ({ payload }) => {
  if (!payload || payload.length === 0) return null;

  return (
    <div className="flex flex-wrap justify-center gap-4 md:gap-6 mt-2">
      {payload.map((entry, index) => (
        <div key={`legend-${entry.value || index}`} className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color || entry.payload?.fill }}
          />
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            {entry.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default CustomLegend;
