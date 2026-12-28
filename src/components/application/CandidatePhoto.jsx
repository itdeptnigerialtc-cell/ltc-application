import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { supabase } from "../../lib/supabase";

export default function CandidatePhoto({
  submissionId,
  name = "Candidate",
}) {
  const { user } = useAuth();
  const viewerId = user?.id;

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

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

  const loading =
    !!viewerId && !!submissionId && !current;

  return (
    <figure className="mx-auto w-40 shrink-0 text-center sm:w-44">
      <div
        aria-busy={loading}
        className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl border border-green-200 bg-green-50 p-2"
      >
        {current?.status === "ready" ? (
          <img
            src={current.url}
            alt={`Profile photo of ${name}`}
            onError={() =>
              setResult({ key, status: "error" })
            }
            className="h-full w-full rounded-xl object-contain"
          />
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
        ) : current?.status === "ready" ? (
          "Current profile photo"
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
  );
}