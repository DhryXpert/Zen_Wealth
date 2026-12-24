import CARD_2 from "../../assets/Images/card2.png";
import { LuTrendingUpDown, LuSparkles, LuShieldCheck } from "react-icons/lu";
import ThemeToggle from "../ThemeToggle";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[var(--surface-page)] text-[var(--text-main)]">
      <div className="w-full md:w-[60vw] px-6 sm:px-12 pt-8 pb-12 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            Zen Wealth
          </h2>
          <ThemeToggle />
        </div>
        <div className="flex-1 flex flex-col justify-center">{children}</div>
      </div>

      <div className="hidden md:flex flex-col justify-between w-[40vw] min-h-screen bg-violet-50 dark:bg-[#161423] overflow-hidden p-8 relative border-l border-[var(--border-default)]">
        <div className="w-48 h-48 rounded-[40px] bg-purple-600/90 absolute -top-7 -left-5" />
        <div className="w-48 h-48 rounded-[40px] border-[20px] border-fuchsia-600/80 absolute top-[32%] right-8" />
        <div className="w-48 h-48 rounded-[40px] bg-violet-500/85 absolute -bottom-7 -left-5" />

        <div className="relative z-10 space-y-3">
          <FeatureHighlightCard
            icon={<LuTrendingUpDown />}
            title="Real-Time Cashflow Tracking"
            description="Monitor income streams, daily spending trends, and category breakdowns."
            color="bg-primary"
          />
          <FeatureHighlightCard
            icon={<LuSparkles />}
            title="AI Financial Insights"
            description="Ask natural questions grounded directly in your personal ledger."
            color="bg-fuchsia-600"
          />
          <FeatureHighlightCard
            icon={<LuShieldCheck />}
            title="Export & Privacy Controls"
            description="Export spreadsheets anytime with isolated user-level records."
            color="bg-emerald-600"
          />
        </div>

        <img
          src={CARD_2}
          alt="Zen Wealth transaction analytics preview"
          className="w-64 lg:w-[88%] relative z-10 mx-auto mt-6 shadow-xl shadow-purple-500/10 rounded-[26px] border border-[var(--border-default)]"
        />
      </div>
    </div>
  );
};

export default AuthLayout;

const FeatureHighlightCard = ({ icon, title, description, color }) => {
  return (
    <div className="flex items-start gap-4 bg-[var(--surface-card)]/95 backdrop-blur-sm p-4 rounded-xl shadow-md border border-[var(--border-default)]">
      <div
        className={`w-11 h-11 shrink-0 flex items-center justify-center text-xl text-white ${color} rounded-full shadow-md`}
      >
        {icon}
      </div>
      <div>
        <h6 className="text-sm font-semibold text-[var(--text-main)]">
          {title}
        </h6>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
};
