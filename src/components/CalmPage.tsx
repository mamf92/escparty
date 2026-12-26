import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "../design/cx";

/** Standard screen landmarks, shared by controller and TV layouts. */
export const CalmPage = ({ title, subtitle, children, actions, footer, className }: {
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) => (
  <main className={cx("calm-page", className)}>
    <div className="encore-heading">
      <h1 className="esc-title"><span className="esc-title-text">{title}</span></h1>
      {subtitle && <p className="esc-subtitle">{subtitle}</p>}
    </div>
    {children}
    {actions && <div className="calm-actions">{actions}</div>}
    {footer && <footer>{footer}</footer>}
  </main>
);

export const CalmLink = ({ className, type = "button", ...props }: ComponentPropsWithRef<"button">) => (
  <button type={type} className={cx("esc-link", className)} {...props} />
);
export const CalmNote = ({ className, ...props }: ComponentPropsWithRef<"p">) => (
  <p className={cx("esc-note", className)} {...props} />
);
