"use client";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, className = "btn-primary", pendingText = "Einen Moment …", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} {...rest} disabled={pending || rest.disabled}>{pending ? pendingText : children}</button>;
}
