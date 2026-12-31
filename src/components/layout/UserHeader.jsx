import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/images/ltc-logo.jpeg";
import { supabase } from "../../lib/supabase";

const PHOTO_BUCKET = "profile-photos";
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

const IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default function UserHeader({
  profile,
  onPhotoSaved,
  onPhotoBusyChange,
  photoDisabled = false,
  photoButtonId,
}) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const uploadingRef = useRef(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [photoOverride, setPhotoOverride] = useState(null);
  const [photo, setPhoto] = useState(null);

  const name = profile.full_name?.trim() || "Nigeria LTC Applicant";

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const photoPath =
    photoOverride?.userId === profile.id
      ? photoOverride.path
      : profile.avatar_url;

  const displayedPhoto =
    photo?.path === photoPath ? photo.url : null;

  const notificationVisible = uploading || Boolean(error || message);

  function dismissNotification() {
    setError("");
    setMessage("");
  }

  useEffect(() => {
    let cancelled = false;
    let objectUrl;

    async function loadPhoto() {
      if (!photoPath) return;

      try {
        const { data, error: downloadError } = await supabase.storage
          .from(PHOTO_BUCKET)
          .download(photoPath);

        if (downloadError) throw downloadError;
        if (cancelled) return;

        objectUrl = URL.createObjectURL(data);

        setPhoto({
          path: photoPath,
          url: objectUrl,
        });
      } catch {
        if (!cancelled) {
          setPhoto(null);
          setError(
            "Your photo could not be displayed. Click your initials to upload it again."
          );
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
  }, [photoPath]);

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || uploadingRef.current || photoDisabled) return;

    dismissNotification();

    const extension = IMAGE_EXTENSIONS[file.type];

    if (!extension) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size === 0 || file.size > MAX_PHOTO_SIZE) {
      setError("Choose a non-empty image no larger than 2 MB.");
      return;
    }

    uploadingRef.current = true;
    setUploading(true);
    onPhotoBusyChange?.(true);

    try {
      const previewUrl = URL.createObjectURL(file);

      try {
        await new Promise((resolve, reject) => {
          const image = new Image();

          image.onload = () => resolve();
          image.onerror = () =>
            reject(
              new Error("This image could not be opened. Choose another.")
            );

          image.src = previewUrl;
        });
      } finally {
        URL.revokeObjectURL(previewUrl);
      }

      const newPath = `${profile.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(newPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: updatedProfile, error: profileError } = await supabase
        .from("profiles")
        .update({ avatar_url: newPath })
        .eq("id", profile.id)
        .select("avatar_url")
        .single();

      if (profileError) throw profileError;

      setPhotoOverride({
        userId: profile.id,
        path: updatedProfile.avatar_url,
      });

      onPhotoSaved?.({
        id: profile.id,
        avatar_url: updatedProfile.avatar_url,
      });
      setMessage("Profile photo updated.");
    } catch (err) {
      setError(
        err?.message || "Unable to update your photo. Please try again."
      );
    } finally {
      uploadingRef.current = false;
      setUploading(false);
      onPhotoBusyChange?.(false);
    }
  }

  async function handleLogout() {
    if (loggingOut || uploadingRef.current) return;

    setLoggingOut(true);
    dismissNotification();

    try {
      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });

      if (signOutError) throw signOutError;

      navigate("/signin", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="relative z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/candidate/dashboard"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
        >
          <img
            src={logo}
            alt=""
            className="h-12 w-12 object-contain"
          />

          <span>
            <span className="block text-sm font-bold text-green-900">
              Nigeria Light Training Center
            </span>

            <span className="mt-1 block text-xs text-slate-500">
              Applicant Portal
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            {/* Photo and its notification */}
            <div className="relative shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Choose a profile photo"
                onChange={handlePhotoChange}
                disabled={uploading || loggingOut || photoDisabled}
                className="hidden"
              />

              <button
                type="button"
                aria-label={
                  uploading
                    ? "Uploading profile photo"
                    : "Upload or change your profile photo"
                }
                id={photoButtonId}
                aria-busy={uploading}
                title="Change profile photo"
                disabled={uploading || loggingOut || photoDisabled}
                onClick={() => fileInputRef.current?.click()}
                className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-green-200 bg-green-100 text-sm font-bold text-green-900 transition hover:ring-4 hover:ring-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
              >
                {uploading ? (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-green-900/20 border-t-green-900 motion-reduce:animate-none"
                  />
                ) : displayedPhoto ? (
                  <img
                    src={displayedPhoto}
                    alt=""
                    onError={() => {
                      setPhoto(null);
                      setError(
                        "Your photo could not be displayed. Please upload another."
                      );
                    }}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span aria-hidden="true">{initials}</span>
                )}

                {!uploading && (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-green-900 text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3"
                    >
                      <path d="M14 4h-4L8 7H4v13h16V7h-4Z" />
                      <circle cx="12" cy="13" r="3" />
                    </svg>
                  </span>
                )}
              </button>

              {/* Left-aligned on mobile to stay within the screen. */}
              {notificationVisible && (
                <div className="absolute left-0 top-full z-50 mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 text-left shadow-lg sm:left-auto sm:right-0">
                  {uploading ? (
                    <p
                      role="status"
                      className="text-xs leading-5 text-slate-600"
                    >
                      Uploading your photo...
                    </p>
                  ) : error ? (
                    <p
                      role="alert"
                      className="text-xs leading-5 text-red-700"
                    >
                      {error}
                    </p>
                  ) : (
                    <p
                      role="status"
                      className="text-xs leading-5 text-green-700"
                    >
                      {message}
                    </p>
                  )}

                  {!uploading && (
                    <button
                      type="button"
                      onClick={dismissNotification}
                      className="mt-3 rounded text-xs font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              )}
            </div>

            <span className="max-w-40 truncate text-sm font-semibold text-slate-700 sm:max-w-60">
              {name}
            </span>
          </div>

          <button
            type="button"
            disabled={loggingOut || uploading}
            onClick={handleLogout}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-60"
          >
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </div>
      </div>
    </header>
  );
}