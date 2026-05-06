"use client";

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
    console.error("Global Error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center bg-surface p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-border">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-red-500 text-3xl font-bold">!</span>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">Something went wrong!</h2>
          <p className="text-muted-foreground mb-8">
            An unexpected error occurred in ZeroPlate. Our technical team has been notified.
          </p>
          <Button 
            onClick={() => reset()} 
            className="w-full bg-primary hover:bg-primary/90 text-white h-12"
          >
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
