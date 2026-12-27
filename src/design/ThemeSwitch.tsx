import { Sparkle, Sparkles } from "lucide-react";
import { cx } from "./cx";
import { useDesignTheme } from "./useDesignTheme";

/**
 * The one control that switches between Calm and Sparkle. A switch, so a
 * screen reader hears "Sparkle mode, switch, off/on"; the label doesn't
 * change with the state, only the switch does.
 */
export const ThemeSwitch = ({ className }: { className?: string }) => {
  const { theme, setTheme } = useDesignTheme();
  const on = theme === "sparkle";
  return (
    <button
      type="button"
      role="switch" aria-label="Sparkle mode"
      aria-checked={on}
      className={cx("esc-theme-switch", className)}
      onClick={() => setTheme(on ? "calm" : "sparkle")}
    >
      <Sparkles size={18} aria-hidden="true" /><span className="switch-text">Sparkle mode</span>
      <span className="esc-theme-switch-track" aria-hidden="true">
        <span className="esc-theme-switch-thumb"><Sparkle size={14} fill="currentColor" /></span>
      </span>
    </button>
  );
};

export default ThemeSwitch;
