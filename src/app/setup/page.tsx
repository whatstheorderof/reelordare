import { Suspense } from "react";
import { SetupFlow } from "@/components/menu/SetupFlow";

export default function SetupPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center text-sm text-ink-faint">
          Loading setup…
        </div>
      }
    >
      <SetupFlow />
    </Suspense>
  );
}
