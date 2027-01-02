
import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { supabase } from "../../lib/supabase";

export default function CandidatePhoto({
  submissionId,
  name = "Candidate",
  previewable = false,
}) {
  const { user } = useAuth();
  const viewerId = user?.id;

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const key = `${viewerId || ""}:${submissionId || ""}:${attempt}`;
  const current = result?.key === key ? result : null;

  const initials = (name.trim() || "Candidate")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  useEffect(() => {
    let cancelled = false;
    let objectUrl;

    if (!viewerId || !submissionId) return;

    async function loadPhoto() {
      try {
        const { data: path, error: pathError } =
          await supabase.rpc("get_submission_photo_path", {
            p_submission_id: submissionId,
          });

        if (pathError) throw pathError;
        if (cancelled) return;

        if (!path) {
          setResult({ key, status: "empty" });
          return;
        }

        const { data: blob, error: downloadError } =
          await supabase.storage
            .from("profile-photos")
            .download(path);

        if (downloadError) throw downloadError;
        if (cancelled) return;

        objectUrl = URL.createObjectURL(blob);

        setResult({
          key,
          status: "ready",
          url: objectUrl,
        });
      } catch {
        if (!cancelled) {
          setResult({ key, status: "error" });
        }
      }
    }

    loadPhoto();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [submissionId, viewerId, key]);

  useEffect(() => {
    if (!previewOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setPreviewOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [previewOpen]);

  // Close the preview if the displayed candidate changes.
  useEffect(() => {
    setPreviewOpen(false);
  }, [submissionId]);

  const loading =
    !!viewerId && !!submissionId && !current;

  const photoReady = current?.status === "ready";

  return (
    <>
      <figure className="mx-auto w-40 shrink-0 text-center sm:w-44">
        <div
          aria-busy={loading}
          className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl border border-green-200 bg-green-50 p-2"
        >
          {photoReady ? (
            previewable ? (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                aria-label={`Preview profile photo of ${name}`}
                aria-haspopup="dialog"
                className="group h-full w-full cursor-zoom-in rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-700 focus-visible:ring-offset-2"
              >
                <img
                  src={current.url}
                  alt={`Profile photo of ${name}`}
                  onError={() =>
                    setResult({ key, status: "error" })
                  }
                  className="h-full w-full rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />

                <span className="sr-only">
                  Open larger profile photo preview
                </span>
              </button>
            ) : (
              <img
                src={current.url}
                alt={`Profile photo of ${name}`}
                onError={() =>
                  setResult({ key, status: "error" })
                }
                className="h-full w-full rounded-xl object-contain"
              />
            )
          ) : (
            <span
              aria-hidden="true"
              className="text-4xl font-bold text-green-800"
            >
              {initials}
            </span>
          )}
        </div>

        <figcaption className="mt-3 text-xs leading-6 text-slate-500">
          {loading ? (
            <span role="status">Loading photo...</span>
          ) : current?.status === "error" ? (
            <span role="status">
              Photo could not be loaded.
            </span>
          ) : photoReady ? (
            previewable ? (
              "Click photo to view larger image"
            ) : (
              "Current profile photo"
            )
          ) : (
            "No profile photo available"
          )}
        </figcaption>

        {current?.status === "error" && (
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="mt-2 rounded px-2 py-1 text-xs font-semibold text-green-800 underline focus-visible:ring-2 focus-visible:ring-green-800"
          >
            Retry photo
          </button>
        )}
      </figure>

      {previewable && previewOpen && photoReady && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 sm:p-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="candidate-photo-preview-title"
            className="relative flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-6">
              <div className="min-w-0">
                <h2
                  id="candidate-photo-preview-title"
                  className="truncate text-base font-semibold text-green-900 sm:text-lg"
                >
                  Candidate profile photo
                </h2>

                <p className="mt-1 truncate text-xs text-slate-500">
                  {name}
                </p>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => setPreviewOpen(false)}
                aria-label="Close photo preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 text-2xl leading-none text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
              >
                &times;
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-950 p-3 sm:p-6">
              <img
                src={current.url}
                alt={`Larger profile photo of ${name}`}
                className="max-h-[78dvh] max-w-full rounded-lg object-contain"
              />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
