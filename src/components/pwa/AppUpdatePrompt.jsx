
import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export default function AppUpdatePrompt() {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisterError(error) {
      console.warn("App update registration failed:", error);
    },
  });

  if (!needRefresh) return null;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 rounded-xl border border-green-200 bg-white p-5 text-slate-800 shadow-xl sm:left-auto sm:max-w-sm"
    >
      <p className="font-semibold">
        An app update is available
      </p>

      <p className="mt-2 text-sm">
        Save your application draft before updating.
        Updating will reload this app and other open tabs
        of this app.
      </p>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          disabled={updating}
          className="rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          onClick={async () => {
            if (
              !window.confirm(
                "Have you saved your work in all open Nigeria LTC app tabs? Updating will reload them."
              )
            ) {
              return;
            }

            setUpdating(true);
            setError("");

            try {
              await updateServiceWorker(true);
            } catch {
              setError(
                "Unable to update. Please try again after saving your draft."
              );
              setUpdating(false);
            }
          }}
        >
          {updating ? "Updating…" : "Update now"}
        </button>

        <button
          type="button"
          disabled={updating}
          className="rounded-lg border px-4 py-2 text-sm"
          onClick={() => setNeedRefresh(false)}
        >
          Later
        </button>
      </div>
    </aside>
  );
}
