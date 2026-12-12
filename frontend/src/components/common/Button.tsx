import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  icon?: IconName;
  variant?: "primary" | "secondary" | "quiet" | "danger";
  disabled?: boolean;
  "aria-describedby"?: string;
}

export function Button({ children, onClick, icon, variant = "primary", disabled = false, ...rest }: ButtonProps) {
  return (
    <button type="button" className={`btn btn-${variant}`} onClick={onClick} disabled={disabled} aria-describedby={rest["aria-describedby"]}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
      {variant === "primary" && !icon && <Icon name="arrow" />}
    </button>
  );
}
