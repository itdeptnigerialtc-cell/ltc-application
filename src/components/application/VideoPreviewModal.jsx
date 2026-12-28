import { useEffect, useId, useRef, useState } from "react";
import { isValidVideoUrl } from "./applicationQuestions";

export default function VideoPreviewModal({
  url,
  title = "Your video presentation",
  buttonLabel = "Preview your video",
}) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  const titleId = useId();
  const hintId = useId();

  const [open, setOpen] = useState(false);

  const valid = isValidVideoUrl(url);

  const videoId = valid
    ? new URL(url.trim()).pathname.split("/")[2]
    : "";

  const embedUrl = videoId
    ? `https://www.loom.com/embed/${encodeURIComponent(videoId)}`
    : "";

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    // Close the preview if its link changes.
    dialogRef.current?.close();
  }, [url]);

  function openPreview() {
    if (!valid) return;

    dialogRef.current?.showModal();
    setOpen(true);
  }

  function closePreview() {
    dialogRef.current?.close();
  }

  function handleClose() {
    // Removing the iframe also stops playback.
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={!valid}
        aria-haspopup="dialog"
        onClick={openPreview}
        className="inline-flex items-center gap-2 rounded-full border border-green-800/20 bg-green-50 px-5 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <circle cx="12" cy="12" r="9" />

          <path
            d="m10 8 6 4-6 4Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>

        {buttonLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={hintId}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closePreview();
          }
        }}
        className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/70"
      >
        <div>
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
            <h2
              id={titleId}
              className="text-base font-semibold text-green-900 sm:text-lg"
            >
              {title}
            </h2>

            <button
              type="button"
              autoFocus
              onClick={closePreview}
              className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="aspect-video bg-slate-950">
            {open && embedUrl && (
              <iframe
                key={embedUrl}
                src={embedUrl}
                title={title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="h-full w-full border-0"
              />
            )}
          </div>

          <p
            id={hintId}
            className="px-5 py-4 text-xs leading-6 text-slate-500 sm:px-6"
          >
            If the video is unavailable, check the Loom link
            and its viewing permissions. Close this preview
            to return to your application.
          </p>
        </div>
      </dialog>
    </>
  );
}