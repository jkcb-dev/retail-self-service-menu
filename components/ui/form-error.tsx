import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FormErrorProps = {
  message: string;
  className?: string;
  onRetry?: () => void;
};

export function FormError({ message, className, onRetry }: FormErrorProps) {
  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      role="alert"
      aria-live="polite"
    >
      <p className="flex items-start gap-2 text-sm text-destructive">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
      {onRetry ? (
        <button
          type="button"
          className="text-sm text-primary underline underline-offset-4"
          onClick={onRetry}
        >
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
