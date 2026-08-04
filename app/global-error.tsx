"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error);
    }
  }, [error]);

  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
        <h2 className="text-xl font-semibold">Algo salió mal</h2>
        <p className="max-w-md text-center text-sm text-muted-foreground">
          Ocurrió un error inesperado. Puedes intentar de nuevo.
        </p>
        <Button onClick={() => reset()}>Reintentar</Button>
      </body>
    </html>
  );
}
