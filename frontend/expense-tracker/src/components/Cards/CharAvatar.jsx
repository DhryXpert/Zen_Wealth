import { getInitials } from "../../utils/helper";

const CharAvatar = ({ fullName, width, height, fontSize, style }) => {
  return (
    <div
      className={`${width || "w-12"} ${height || "h-12"} ${fontSize || "text-base"} ${
        style || ""
      } flex items-center justify-center rounded-full text-[var(--text-main)] font-semibold bg-[var(--surface-subtle)] border border-[var(--border-default)]`}
    >
      {getInitials(fullName || "")}
    </div>
  );
};

export default CharAvatar;
