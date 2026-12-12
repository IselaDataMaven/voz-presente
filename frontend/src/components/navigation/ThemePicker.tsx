import { usePreferences } from "@/app/providers/PreferencesProvider";
import { Icon, type IconName } from "@/components/common/Icon";
import type { Theme } from "@/types";

const OPTIONS: [Theme, string, IconName][] = [
  ["light", "Claro", "sun"],
  ["dark", "Oscuro", "moon"],
  ["calm", "Baja estimulación", "eye"],
];

export function ThemePicker({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = usePreferences();
  return (
    <div className={`theme-picker ${compact ? "compact" : ""}`} role="group" aria-label="Tema visual">
      {OPTIONS.map(([id, label, icon]) => (
        <button
          type="button"
          key={id}
          className={theme === id ? "selected" : ""}
          onClick={() => setTheme(id)}
          aria-pressed={theme === id}
          aria-label={compact ? `Tema ${label.toLowerCase()}` : undefined}
          title={label}
        >
          <Icon name={icon} size={17} />
          {!compact && <span>{label}</span>}
        </button>
      ))}
    </div>
  );
}
