// import {
//   useEffect,
//   useId,
//   useRef,
//   useState,
// } from "react";

// import { supabase } from "../../lib/supabase";
// import VideoPreviewModal from "./VideoPreviewModal";

// import {
//   CERTIFICATE_STATUS_OPTIONS,
//   COMMITMENT_OPTIONS,
//   COMPUTER_PROFICIENCY_OPTIONS,
//   DOCUMENT_BUCKET,
//   INTELLECTUAL_CLUB_OPTIONS,
//   LEADER_CONTACT_AUTHORIZATION,
//   MAX_REFLECTION_LENGTH,
//   PHYSICAL_CLUB_OPTIONS,
//   REFLECTION_INSTRUCTION,
//   REFLECTION_QUESTIONS,
//   isUploadedDocument,
//   isValidVideoUrl,
//   validateDocumentFile,
// } from "./applicationQuestions";

// const inputClass =
//   "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15 disabled:bg-slate-100";

// const yesNo = [
//   ["yes", "Yes"],
//   ["no", "No"],
// ];

// function Question({
//   label,
//   required = false,
//   options,
//   multiline = false,
//   hint,
//   ...props
// }) {
//   const id = useId();

//   const common = {
//     ...props,
//     id,
//     required,
//     className: inputClass,
//     "aria-describedby": hint
//       ? `${id}-hint`
//       : undefined,
//   };

//   return (
//     <div>
//       <label
//         htmlFor={id}
//         className="block text-sm font-semibold leading-6 text-slate-700"
//       >
//         {label}

//         {required && (
//           <span
//             aria-hidden="true"
//             className="ml-1 text-red-600"
//           >
//             *
//           </span>
//         )}
//       </label>

//       {options ? (
//         <select {...common}>
//           <option value="">
//             Select an answer
//           </option>

//           {options.map(([value, text]) => (
//             <option key={value} value={value}>
//               {text}
//             </option>
//           ))}
//         </select>
//       ) : multiline ? (
//         <textarea {...common} rows={5} />
//       ) : (
//         <input {...common} />
//       )}

//       {hint && (
//         <p
//           id={`${id}-hint`}
//           className="mt-2 text-xs leading-6 text-slate-500"
//         >
//           {hint}
//         </p>
//       )}
//     </div>
//   );
// }

// function CheckboxGroup({
//   label,
//   options,
//   value,
//   onChange,
//   hint,
// }) {
//   const id = useId();

//   const selected = Array.isArray(value)
//     ? value
//     : [];

//   return (
//     <fieldset aria-describedby={`${id}-hint`}>
//       <legend className="text-sm font-semibold leading-7 text-slate-700">
//         {label}

//         <span
//           aria-hidden="true"
//           className="ml-1 text-red-600"
//         >
//           *
//         </span>
//       </legend>

//       <p
//         id={`${id}-hint`}
//         className="mt-2 text-xs leading-6 text-slate-500"
//       >
//         {hint ||
//           "Select all that apply. Select at least one option."}
//       </p>

//       <div className="mt-4 grid gap-3 sm:grid-cols-2">
//         {options.map(([key, text]) => (
//           <label
//             key={key}
//             className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 ${
//               selected.includes(key)
//                 ? "border-green-600 bg-green-50 text-green-950"
//                 : "border-slate-200 bg-white text-slate-700"
//             }`}
//           >
//             <input
//               type="checkbox"
//               name={id}
//               value={key}
//               checked={selected.includes(key)}
//               onChange={(event) => {
//                 const next = event.target.checked
//                   ? [
//                       ...new Set([
//                         ...selected,
//                         key,
//                       ]),
//                     ]
//                   : selected.filter(
//                       (item) => item !== key
//                     );

//                 onChange(next);
//               }}
//               className="mt-1 h-4 w-4 shrink-0 accent-green-900 focus-visible:ring-2 focus-visible:ring-green-800"
//             />

//             <span>{text}</span>
//           </label>
//         ))}
//       </div>
//     </fieldset>
//   );
// }

// function DocumentUpload({
//   label,
//   kind,
//   value,
//   onChange,
//   onUploadBusyChange,
// }) {
//   const id = useId();

//   const mountedRef = useRef(false);
//   const busyRef = useRef(false);

//   const [uploading, setUploading] =
//     useState(false);

//   const [downloading, setDownloading] =
//     useState(false);

//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");

//   const uploaded = isUploadedDocument(
//     value,
//     kind
//   );

//   const uploadReady =
//     typeof onUploadBusyChange === "function";

//   useEffect(() => {
//     mountedRef.current = true;

//     return () => {
//       mountedRef.current = false;
//     };
//   }, []);

//   async function handleUpload(event) {
//     const file = event.target.files?.[0];

//     // Allow selecting the same file again.
//     event.target.value = "";

//     if (
//       !file ||
//       busyRef.current ||
//       !uploadReady
//     ) {
//       return;
//     }

//     setError("");
//     setMessage("");

//     const validationError =
//       validateDocumentFile(file);

//     if (validationError) {
//       setError(validationError);
//       return;
//     }

//     busyRef.current = true;
//     setUploading(true);
//     onUploadBusyChange(kind, true);

//     try {
//       const {
//         data: account,
//         error: authError,
//       } = await supabase.auth.getUser();

//       if (authError) throw authError;

//       if (!account.user) {
//         throw new Error(
//           "Please sign in again before uploading your document."
//         );
//       }

//       const extension = {
//         "application/pdf": "pdf",
//         "image/jpeg": "jpg",
//         "image/png": "png",
//       }[file.type];

//       const path =
//         `${account.user.id}/${kind}/` +
//         `${crypto.randomUUID()}.${extension}`;

//       const { error: uploadError } =
//         await supabase.storage
//           .from(DOCUMENT_BUCKET)
//           .upload(path, file, {
//             contentType: file.type,
//             upsert: false,
//           });

//       if (uploadError) throw uploadError;
//       if (!mountedRef.current) return;

//       onChange({
//         path,
//         file_name: file.name.slice(0, 255),
//         mime_type: file.type,
//         size: file.size,
//       });

//       setMessage(
//         "Document uploaded. Save your draft to keep this document linked to your application."
//       );
//     } catch (err) {
//       if (mountedRef.current) {
//         setError(
//           err?.message ||
//             "Unable to upload your document. Please try again."
//         );
//       }
//     } finally {
//       busyRef.current = false;

//       if (mountedRef.current) {
//         setUploading(false);
//       }

//       onUploadBusyChange(kind, false);
//     }
//   }

//   async function downloadDocument() {
//     if (
//       !uploaded ||
//       downloading ||
//       busyRef.current
//     ) {
//       return;
//     }

//     setError("");
//     setDownloading(true);

//     try {
//       const {
//         data,
//         error: downloadError,
//       } = await supabase.storage
//         .from(DOCUMENT_BUCKET)
//         .download(value.path);

//       if (downloadError) throw downloadError;
//       if (!mountedRef.current) return;

//       const url = URL.createObjectURL(data);

//       const link = document.createElement("a");
//       link.href = url;
//       link.download = value.file_name;

//       document.body.appendChild(link);
//       link.click();
//       link.remove();

//       window.setTimeout(() => {
//         URL.revokeObjectURL(url);
//       }, 1000);
//     } catch (err) {
//       if (mountedRef.current) {
//         setError(
//           err?.message ||
//             "Unable to download your document."
//         );
//       }
//     } finally {
//       if (mountedRef.current) {
//         setDownloading(false);
//       }
//     }
//   }

//   return (
//     <div
//       aria-busy={uploading}
//       className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
//     >
//       <label
//         htmlFor={id}
//         className="block text-sm font-semibold leading-7 text-slate-700"
//       >
//         {label}

//         <span
//           aria-hidden="true"
//           className="ml-1 text-red-600"
//         >
//           *
//         </span>
//       </label>

//       <p
//         id={`${id}-hint`}
//         className="mt-2 text-xs leading-6 text-slate-500"
//       >
//         PDF, JPG, or PNG. Maximum file size:
//         5 MB. Your document is stored privately.
//       </p>

//       {uploaded && (
//         <p className="mt-3 break-words text-sm font-semibold text-green-900">
//           Current document: {value.file_name}
//         </p>
//       )}

//       <input
//         id={id}
//         type="file"
//         accept="application/pdf,image/jpeg,image/png"
//         disabled={
//           uploading ||
//           downloading ||
//           !uploadReady
//         }
//         aria-describedby={`${id}-hint`}
//         onChange={handleUpload}
//         className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-green-900 file:px-5 file:py-3 file:text-sm file:font-semibold file:text-white hover:file:bg-green-800 disabled:opacity-60"
//       />

//       {!uploadReady && (
//         <p
//           role="status"
//           className="mt-3 text-sm text-slate-600"
//         >
//           Document uploads are temporarily
//           unavailable. You can save your draft
//           and return later.
//         </p>
//       )}

//       {uploaded && (
//         <button
//           type="button"
//           onClick={downloadDocument}
//           disabled={uploading || downloading}
//           className="mt-4 rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50"
//         >
//           {downloading
//             ? "Preparing document..."
//             : "Download current document"}
//         </button>
//       )}

//       <div
//         role="status"
//         aria-live="polite"
//         className="mt-3 text-sm leading-6 text-green-800"
//       >
//         {uploading
//           ? "Uploading your document. Please keep this page open..."
//           : message}
//       </div>

//       {error && (
//         <p
//           role="alert"
//           className="mt-3 text-sm leading-6 text-red-700"
//         >
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

// export default function ApplicationAdditionalSteps({
//   step,
//   answers,
//   onChange,
//   today,
//   onUploadBusyChange,
// }) {
//   const field = (section, name) => ({
//     name,
//     value: answers[section]?.[name] ?? "",
//     onChange: (event) =>
//       onChange(
//         section,
//         name,
//         event.target.value
//       ),
//   });

//   const mission =
//     answers.missionary_service || {};

//   const education =
//     answers.education || {};

//   const readiness =
//     answers.program_readiness || {};

//   const interests =
//     answers.activity_interests || {};

//   const declarations =
//     answers.declarations || {};

//   if (step === 3) {
//     return (
//       <div className="grid gap-6 sm:grid-cols-2">
//         <div className="sm:col-span-2">
//           <Question
//             label="Mission name"
//             required
//             maxLength={200}
//             placeholder="Enter the mission where you served"
//             {...field(
//               "missionary_service",
//               "mission_name"
//             )}
//           />
//         </div>

//         <Question
//           label="Name of Mission President"
//           required
//           maxLength={160}
//           {...field(
//             "missionary_service",
//             "mission_president_name"
//           )}
//         />

//         <Question
//           label="Mission President’s email address"
//           required
//           type="email"
//           maxLength={254}
//           autoCapitalize="none"
//           spellCheck={false}
//           {...field(
//             "missionary_service",
//             "mission_president_email"
//           )}
//         />

//         <Question
//           label="Mission start date"
//           required
//           type="date"
//           max={
//             mission.end_date &&
//             mission.end_date < today
//               ? mission.end_date
//               : today
//           }
//           {...field(
//             "missionary_service",
//             "start_date"
//           )}
//         />

//         <Question
//           label="Mission end date"
//           required
//           type="date"
//           min={mission.start_date || undefined}
//           max={today}
//           {...field(
//             "missionary_service",
//             "end_date"
//           )}
//         />

//         <div className="sm:col-span-2">
//           <Question
//             label="What languages can you speak?"
//             required
//             maxLength={500}
//             hint="List the languages you speak, separated by commas."
//             {...field(
//               "missionary_service",
//               "languages"
//             )}
//           />
//         </div>

//         <div className="space-y-5 sm:col-span-2">
//           <Question
//             label="Certificate of Mission Service Completion"
//             required
//             options={CERTIFICATE_STATUS_OPTIONS}
//             {...field(
//               "missionary_service",
//               "certificate_status"
//             )}
//           />

//           {mission.certificate_status ===
//             "uploaded" && (
//             <DocumentUpload
//               label="Upload your Certificate of Mission Service Completion"
//               kind="mission_certificate"
//               value={mission.certificate_document}
//               onChange={(document) =>
//                 onChange(
//                   "missionary_service",
//                   "certificate_document",
//                   document
//                 )
//               }
//               onUploadBusyChange={
//                 onUploadBusyChange
//               }
//             />
//           )}

//           {mission.certificate_status ===
//             "not_issued" && (
//             <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900">
//               You may continue. Admissions can
//               verify your missionary service
//               through the recommendation process.
//             </p>
//           )}
//         </div>
//       </div>
//     );
//   }

//   if (step === 4) {
//     return (
//       <div className="space-y-7">
//         <p className="rounded-2xl border border-green-200 bg-green-50 p-5 text-sm leading-7 text-green-900">
//           {REFLECTION_INSTRUCTION}
//         </p>

//         {REFLECTION_QUESTIONS.map(
//           ([key, label]) => (
//             <Question
//               key={key}
//               label={label}
//               required
//               multiline
//               maxLength={MAX_REFLECTION_LENGTH}
//               hint={`Write in your own words. Maximum ${MAX_REFLECTION_LENGTH.toLocaleString()} characters.`}
//               {...field(
//                 "personal_reflection",
//                 key
//               )}
//             />
//           )
//         )}
//       </div>
//     );
//   }

//   if (step === 5) {
//     return (
//       <div className="space-y-7">
//         <Question
//           label="Are you a current BYU-Pathway Worldwide student?"
//           required
//           options={yesNo}
//           {...field(
//             "education",
//             "current_student"
//           )}
//         />

//         {education.current_student ===
//           "yes" && (
//           <Question
//             label="Are you planning to enroll in the coming BYU-Pathway Worldwide block?"
//             required
//             options={yesNo}
//             {...field(
//               "education",
//               "next_session"
//             )}
//           />
//         )}

//         {education.current_student === "no" && (
//           <Question
//             label="Coming block enrollment"
//             name="next_session_na"
//             value="N/A"
//             readOnly
//             hint="This question does not apply because you are not currently a BYU-Pathway Worldwide student."
//           />
//         )}

//         <div className="border-t border-slate-200 pt-6">
//           <CheckboxGroup
//             label="What is your level of computer proficiency?"
//             options={
//               COMPUTER_PROFICIENCY_OPTIONS
//             }
//             value={
//               education.computer_proficiency
//             }
//             onChange={(values) =>
//               onChange(
//                 "education",
//                 "computer_proficiency",
//                 values
//               )
//             }
//             hint="Select all that apply. Selecting no or limited computer skills clears the other options."
//           />
//         </div>
//       </div>
//     );
//   }

//   if (step === 6) {
//     return (
//       <div className="space-y-8">
//         <CheckboxGroup
//           label="Which physical activity clubs would you be interested in joining?"
//           options={PHYSICAL_CLUB_OPTIONS}
//           value={interests.physical_clubs}
//           onChange={(values) =>
//             onChange(
//               "activity_interests",
//               "physical_clubs",
//               values
//             )
//           }
//         />

//         <CheckboxGroup
//           label="Which intellectual activity clubs would you be interested in joining?"
//           options={INTELLECTUAL_CLUB_OPTIONS}
//           value={interests.intellectual_clubs}
//           onChange={(values) =>
//             onChange(
//               "activity_interests",
//               "intellectual_clubs",
//               values
//             )
//           }
//         />

//         <div className="space-y-6 border-t border-slate-200 pt-6">
//           <Question
//             label="If accepted, how committed are you to fully participate in all aspects of the program: spiritual, instructional, and practical?"
//             required
//             options={COMMITMENT_OPTIONS}
//             {...field(
//               "program_readiness",
//               "participation_commitment"
//             )}
//           />

//           <Question
//             label="On a scale of 1–5, how prepared are you to commit fully to a structured, disciplined program focused on spiritual and personal development?"
//             required
//             options={[
//               ["1", "1 — Not prepared"],
//               ["2", "2"],
//               ["3", "3"],
//               ["4", "4"],
//               ["5", "5 — Fully prepared"],
//             ]}
//             {...field(
//               "program_readiness",
//               "preparedness_rating"
//             )}
//           />

//           <Question
//             label="Are you available and willing to live on campus full-time throughout the three-month program?"
//             required
//             options={yesNo}
//             {...field(
//               "program_readiness",
//               "willing_to_relocate"
//             )}
//           />
//         </div>

//         <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
//           <Question
//             label="Do you need an accommodation due to a physical or health limitation? (optional)"
//             options={yesNo}
//             hint="Describe the support you need. You do not need to provide a detailed medical history here."
//             {...field(
//               "program_readiness",
//               "needs_accommodation"
//             )}
//           />

//           {readiness.needs_accommodation ===
//             "yes" && (
//             <Question
//               label="Please explain the accommodation or support you need"
//               required
//               multiline
//               maxLength={2000}
//               {...field(
//                 "program_readiness",
//                 "accommodation_details"
//               )}
//             />
//           )}
//         </div>

//         <section
//           aria-labelledby="application-consent-title"
//           className="space-y-6 border-t border-slate-200 pt-6"
//         >
//           <h2
//             id="application-consent-title"
//             className="text-lg font-semibold text-green-900"
//           >
//             Declarations & Consent
//           </h2>

//           <Question
//             label="I confirm that the information provided in this application is accurate and complete."
//             required
//             options={yesNo}
//             {...field(
//               "declarations",
//               "information_accurate"
//             )}
//           />

//           <Question
//             label="I have discussed the LTC Three-Month Scholarship Program with my parent or guardian, and they have approved me to apply."
//             required
//             options={yesNo}
//             {...field(
//               "declarations",
//               "guardian_approval"
//             )}
//           />

//           {declarations.guardian_approval ===
//             "no" && (
//             <p className="rounded-xl bg-amber-50 p-4 text-sm leading-7 text-amber-950">
//               You can save your draft and return
//               after discussing the program with
//               your parent or guardian and
//               obtaining their approval.
//             </p>
//           )}

//           <DocumentUpload
//             label="Upload your parent’s or guardian’s consent"
//             kind="guardian_consent"
//             value={
//               declarations.guardian_consent_document
//             }
//             onChange={(document) =>
//               onChange(
//                 "declarations",
//                 "guardian_consent_document",
//                 document
//               )
//             }
//             onUploadBusyChange={
//               onUploadBusyChange
//             }
//           />

//           <Question
//             label={LEADER_CONTACT_AUTHORIZATION}
//             required
//             options={[
//               ["yes", "Yes, I agree"],
//             ]}
//             {...field(
//               "declarations",
//               "leader_contact_authorized"
//             )}
//           />
//         </section>
//       </div>
//     );
//   }

//   if (step === 7) {
//     const videoUrl =
//       typeof answers.video_presentation
//         ?.video_url === "string"
//         ? answers.video_presentation.video_url.trim()
//         : "";

//     return (
//       <section
//         aria-labelledby="video-title"
//         className="space-y-6"
//       >
//         <div>
//           <h2
//             id="video-title"
//             className="text-xl font-semibold text-green-900"
//           >
//             Paste your video link here
//           </h2>

//           <p className="mt-3 text-sm leading-7 text-slate-600">
//             Record a short Loom video of no more
//             than two minutes. Introduce yourself
//             and explain why you would like to
//             join the Light Training Centre.
//           </p>
//         </div>

//         <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
//           <ol className="list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-700">
//             <li>
//               Record your introduction in your
//               own words.
//             </li>

//             <li>
//               Copy the Loom share link after
//               your recording is ready.
//             </li>

//             <li>
//               Paste it below and check that
//               Admissions can open it.
//             </li>
//           </ol>
//         </div>

//         <Question
//           label="Video presentation link"
//           required
//           type="url"
//           maxLength={2048}
//           placeholder="https://www.loom.com/share/your-video-id"
//           hint="Use the Loom share link, rather than a link to your recording library. Maximum video length: 2 minutes."
//           {...field(
//             "video_presentation",
//             "video_url"
//           )}
//         />

//         {isValidVideoUrl(videoUrl) && (
//           <VideoPreviewModal
//             url={videoUrl}
//             title="Your video presentation"
//             buttonLabel="Preview your video"
//           />
//         )}
//       </section>
//     );
//   }

//   return null;
// }



import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import { supabase } from "../../lib/supabase";
import VideoPreviewModal from "./VideoPreviewModal";

import {
  CERTIFICATE_STATUS_OPTIONS,
  COMMITMENT_OPTIONS,
  COMPUTER_PROFICIENCY_OPTIONS,
  DOCUMENT_BUCKET,
  INTELLECTUAL_CLUB_OPTIONS,
  LEADER_CONTACT_AUTHORIZATION,
  MAX_REFLECTION_LENGTH,
  PHYSICAL_CLUB_OPTIONS,
  REFLECTION_INSTRUCTION,
  REFLECTION_QUESTIONS,
  isUploadedDocument,
  isValidVideoUrl,
  validateDocumentFile,
} from "./applicationQuestions";

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-green-800 focus:ring-2 focus:ring-green-800/15 disabled:bg-slate-100";

const yesNo = [
  ["yes", "Yes"],
  ["no", "No"],
];

function Question({
  label,
  required = false,
  options,
  multiline = false,
  hint,
  ...props
}) {
  const id = useId();

  const common = {
    ...props,
    id,
    required,
    className: inputClass,
    "aria-describedby":
      hint ? `${id}-hint` : undefined,
  };

  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-semibold leading-6 text-slate-700"
      >
        {label}

        {required && (
          <span
            aria-hidden="true"
            className="ml-1 text-red-600"
          >
            *
          </span>
        )}
      </label>

      {options ? (
        <select {...common}>
          <option value="">
            Select an answer
          </option>

          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      ) : multiline ? (
        <textarea {...common} rows={5} />
      ) : (
        <input {...common} />
      )}

      {hint && (
        <p
          id={`${id}-hint`}
          className="mt-2 text-xs leading-6 text-slate-500"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

function CheckboxGroup({
  label,
  options,
  value,
  onChange,
  hint,
}) {
  const id = useId();

  const selected = Array.isArray(value)
    ? value
    : [];

  return (
    <fieldset
      aria-describedby={`${id}-hint`}
    >
      <legend className="text-sm font-semibold leading-7 text-slate-700">
        {label}
        <span
          aria-hidden="true"
          className="ml-1 text-red-600"
        >
          *
        </span>
      </legend>

      <p
        id={`${id}-hint`}
        className="mt-2 text-xs leading-6 text-slate-500"
      >
        {hint ||
          "Select all that apply. Select at least one option."}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {options.map(([key, text]) => (
          <label
            key={key}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-6 ${
              selected.includes(key)
                ? "border-green-600 bg-green-50 text-green-950"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            <input
              type="checkbox"
              name={id}
              value={key}
              checked={selected.includes(key)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [
                        ...new Set([
                          ...selected,
                          key,
                        ]),
                      ]
                    : selected.filter(
                        (item) => item !== key
                      )
                )
              }
              className="mt-1 h-4 w-4 shrink-0 accent-green-900 focus-visible:ring-2 focus-visible:ring-green-800"
            />

            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DocumentUpload({
  label,
  kind,
  value,
  onChange,
  onUploadBusyChange,
}) {
  const id = useId();
  const mountedRef = useRef(false);
  const busyRef = useRef(false);

  const [uploading, setUploading] =
    useState(false);

  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] =
    useState("");

  const uploaded = isUploadedDocument(
    value,
    kind
  );

  const uploadReady =
    typeof onUploadBusyChange === "function";

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (
      !file ||
      busyRef.current ||
      !uploadReady
    ) {
      return;
    }

    setError("");
    setMessage("");

    const validationError =
      validateDocumentFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    busyRef.current = true;
    setUploading(true);
    onUploadBusyChange(kind, true);

    try {
      const {
        data: account,
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!account.user) {
        throw new Error(
          "Please sign in again before uploading your document."
        );
      }

      const extension = {
        "application/pdf": "pdf",
        "image/jpeg": "jpg",
        "image/png": "png",
      }[file.type];

      const path =
        `${account.user.id}/${kind}/` +
        `${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } =
        await supabase.storage
          .from(DOCUMENT_BUCKET)
          .upload(path, file, {
            contentType: file.type,
            upsert: false,
          });

      if (uploadError) throw uploadError;
      if (!mountedRef.current) return;

      onChange({
        path,
        file_name: file.name.slice(0, 255),
        mime_type: file.type,
        size: file.size,
      });

      setMessage(
        "Document uploaded. Save your draft to keep this document linked to your application."
      );
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err?.message ||
            "Unable to upload your document. Please try again."
        );
      }
    } finally {
      busyRef.current = false;

      if (mountedRef.current) {
        setUploading(false);
      }

      onUploadBusyChange(kind, false);
    }
  }

  async function downloadDocument() {
    if (
      !uploaded ||
      downloading ||
      busyRef.current
    ) {
      return;
    }

    setError("");
    setDownloading(true);

    try {
      const {
        data,
        error: downloadError,
      } = await supabase.storage
        .from(DOCUMENT_BUCKET)
        .download(value.path);

      if (downloadError) {
        throw downloadError;
      }

      if (!mountedRef.current) return;

      const url = URL.createObjectURL(data);
      const link =
        document.createElement("a");

      link.href = url;
      link.download = value.file_name;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );
    } catch (err) {
      if (mountedRef.current) {
        setError(
          err?.message ||
            "Unable to download your document."
        );
      }
    } finally {
      if (mountedRef.current) {
        setDownloading(false);
      }
    }
  }

  return (
    <div
      aria-busy={uploading}
      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
    >
      <label
        htmlFor={id}
        className="block text-sm font-semibold leading-7 text-slate-700"
      >
        {label}

        <span
          aria-hidden="true"
          className="ml-1 text-red-600"
        >
          *
        </span>
      </label>

      <p
        id={`${id}-hint`}
        className="mt-2 text-xs leading-6 text-slate-500"
      >
        PDF, JPG, or PNG. Maximum file size:
        5 MB. Your document is stored privately.
      </p>

      {uploaded && (
        <p className="mt-3 break-words text-sm font-semibold text-green-900">
          Current document: {value.file_name}
        </p>
      )}

      <input
        id={id}
        type="file"
        accept="application/pdf,image/jpeg,image/png"
        disabled={
          uploading ||
          downloading ||
          !uploadReady
        }
        aria-describedby={`${id}-hint`}
        onChange={handleUpload}
        className="mt-4 block w-full text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-green-900 file:px-5 file:py-3 file:text-sm file:font-semibold file:text-white hover:file:bg-green-800 disabled:opacity-60"
      />

      {uploaded && (
        <button
          type="button"
          onClick={downloadDocument}
          disabled={uploading || downloading}
          className="mt-4 rounded text-sm font-semibold text-green-800 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-green-800 disabled:opacity-50"
        >
          {downloading
            ? "Preparing document..."
            : "Download current document"}
        </button>
      )}

      <div
        role="status"
        aria-live="polite"
        className="mt-3 text-sm leading-6 text-green-800"
      >
        {uploading
          ? "Uploading your document. Please keep this page open..."
          : message}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 text-sm leading-6 text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function ApplicationAdditionalSteps({
  step,
  answers,
  onChange,
  today,
  onUploadBusyChange,
  editableSections = null,
}) {
  const visible = (section) =>
    !Array.isArray(editableSections) ||
    editableSections.includes(section);

  const field = (section, name) => ({
    name,
    value: answers[section]?.[name] ?? "",
    onChange: (event) =>
      onChange(
        section,
        name,
        event.target.value
      ),
  });

  const mission =
    answers.missionary_service || {};

  const education =
    answers.education || {};

  const readiness =
    answers.program_readiness || {};

  const interests =
    answers.activity_interests || {};

  const declarations =
    answers.declarations || {};

  if (step === 3) {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Question
            label="Mission name"
            required
            maxLength={200}
            placeholder="Enter the mission where you served"
            {...field(
              "missionary_service",
              "mission_name"
            )}
          />
        </div>

        <Question
          label="Name of Mission President"
          required
          maxLength={160}
          {...field(
            "missionary_service",
            "mission_president_name"
          )}
        />

        <Question
          label="Mission President’s email address"
          required
          type="email"
          maxLength={254}
          autoCapitalize="none"
          spellCheck={false}
          {...field(
            "missionary_service",
            "mission_president_email"
          )}
        />

        <Question
          label="Mission start date"
          required
          type="date"
          max={
            mission.end_date &&
            mission.end_date < today
              ? mission.end_date
              : today
          }
          {...field(
            "missionary_service",
            "start_date"
          )}
        />

        <Question
          label="Mission end date"
          required
          type="date"
          min={
            mission.start_date || undefined
          }
          max={today}
          {...field(
            "missionary_service",
            "end_date"
          )}
        />

        <div className="sm:col-span-2">
          <Question
            label="What languages can you speak?"
            required
            maxLength={500}
            hint="List the languages you speak, separated by commas."
            {...field(
              "missionary_service",
              "languages"
            )}
          />
        </div>

        <div className="space-y-5 sm:col-span-2">
          <Question
            label="Certificate of Mission Service Completion"
            required
            options={CERTIFICATE_STATUS_OPTIONS}
            {...field(
              "missionary_service",
              "certificate_status"
            )}
          />

          {mission.certificate_status ===
            "uploaded" && (
            <DocumentUpload
              label="Upload your Certificate of Mission Service Completion"
              kind="mission_certificate"
              value={
                mission.certificate_document
              }
              onChange={(document) =>
                onChange(
                  "missionary_service",
                  "certificate_document",
                  document
                )
              }
              onUploadBusyChange={
                onUploadBusyChange
              }
            />
          )}

          {mission.certificate_status ===
            "not_issued" && (
            <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-7 text-green-900">
              You may continue. Admissions can
              verify your missionary service
              through the recommendation process.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (step === 4) {
    return (
      <div className="space-y-7">
        <p className="rounded-2xl border border-green-200 bg-green-50 p-5 text-sm leading-7 text-green-900">
          {REFLECTION_INSTRUCTION}
        </p>

        {REFLECTION_QUESTIONS.map(
          ([key, label]) => (
            <Question
              key={key}
              label={label}
              required
              multiline
              maxLength={
                MAX_REFLECTION_LENGTH
              }
              hint={`Write in your own words. Maximum ${MAX_REFLECTION_LENGTH.toLocaleString()} characters.`}
              {...field(
                "personal_reflection",
                key
              )}
            />
          )
        )}
      </div>
    );
  }

  if (step === 5) {
    return (
      <div className="space-y-7">
        <Question
          label="Are you a current BYU-Pathway Worldwide student?"
          required
          options={yesNo}
          {...field(
            "education",
            "current_student"
          )}
        />

        {education.current_student ===
          "yes" && (
          <Question
            label="Are you planning to enroll in the coming BYU-Pathway Worldwide block?"
            required
            options={yesNo}
            {...field(
              "education",
              "next_session"
            )}
          />
        )}

        {education.current_student ===
          "no" && (
          <Question
            label="Coming block enrollment"
            name="next_session_na"
            value="N/A"
            readOnly
            hint="This question does not apply because you are not currently a BYU-Pathway Worldwide student."
          />
        )}

        <div className="border-t border-slate-200 pt-6">
          <CheckboxGroup
            label="What is your level of computer proficiency?"
            options={
              COMPUTER_PROFICIENCY_OPTIONS
            }
            value={
              education.computer_proficiency
            }
            onChange={(values) =>
              onChange(
                "education",
                "computer_proficiency",
                values
              )
            }
            hint="Select all that apply. Selecting no or limited computer skills clears the other options."
          />
        </div>
      </div>
    );
  }

  if (step === 6) {
    return (
      <div className="space-y-8">
        {visible("activity_interests") && (
          <>
            <CheckboxGroup
              label="Which physical activity clubs would you be interested in joining?"
              options={
                PHYSICAL_CLUB_OPTIONS
              }
              value={
                interests.physical_clubs
              }
              onChange={(values) =>
                onChange(
                  "activity_interests",
                  "physical_clubs",
                  values
                )
              }
            />

            <CheckboxGroup
              label="Which intellectual activity clubs would you be interested in joining?"
              options={
                INTELLECTUAL_CLUB_OPTIONS
              }
              value={
                interests.intellectual_clubs
              }
              onChange={(values) =>
                onChange(
                  "activity_interests",
                  "intellectual_clubs",
                  values
                )
              }
            />
          </>
        )}

        {visible("program_readiness") && (
          <>
            <div className="space-y-6 border-t border-slate-200 pt-6">
              <Question
                label="If accepted, how committed are you to fully participate in all aspects of the program: spiritual, instructional, and practical?"
                required
                options={
                  COMMITMENT_OPTIONS
                }
                {...field(
                  "program_readiness",
                  "participation_commitment"
                )}
              />

              <Question
                label="On a scale of 1–5, how prepared are you to commit fully to a structured, disciplined program focused on spiritual and personal development?"
                required
                options={[
                  ["1", "1 — Not prepared"],
                  ["2", "2"],
                  ["3", "3"],
                  ["4", "4"],
                  ["5", "5 — Fully prepared"],
                ]}
                {...field(
                  "program_readiness",
                  "preparedness_rating"
                )}
              />

              <Question
                label="Are you available and willing to live on campus full-time throughout the three-month program?"
                required
                options={yesNo}
                {...field(
                  "program_readiness",
                  "willing_to_relocate"
                )}
              />
            </div>

            <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <Question
                label="Do you need an accommodation due to a physical or health limitation? (optional)"
                options={yesNo}
                hint="Describe the support you need. You do not need to provide a detailed medical history here."
                {...field(
                  "program_readiness",
                  "needs_accommodation"
                )}
              />

              {readiness.needs_accommodation ===
                "yes" && (
                <Question
                  label="Please explain the accommodation or support you need"
                  required
                  multiline
                  maxLength={2000}
                  {...field(
                    "program_readiness",
                    "accommodation_details"
                  )}
                />
              )}
            </div>
          </>
        )}

        {visible("declarations") && (
          <section
            aria-labelledby="application-consent-title"
            className="space-y-6 border-t border-slate-200 pt-6"
          >
            <h2
              id="application-consent-title"
              className="text-lg font-semibold text-green-900"
            >
              Declarations & Consent
            </h2>

            <Question
              label="I confirm that the information provided in this application is accurate and complete."
              required
              options={yesNo}
              {...field(
                "declarations",
                "information_accurate"
              )}
            />

            <Question
              label="I have discussed the LTC Three-Month Scholarship Program with my parent or guardian, and they have approved me to apply."
              required
              options={yesNo}
              {...field(
                "declarations",
                "guardian_approval"
              )}
            />

            {declarations.guardian_approval ===
              "no" && (
              <p className="rounded-xl bg-amber-50 p-4 text-sm leading-7 text-amber-950">
                You can save your draft and
                return after discussing the
                program with your parent or
                guardian and obtaining their
                approval.
              </p>
            )}

            <DocumentUpload
              label="Upload your parent’s or guardian’s consent"
              kind="guardian_consent"
              value={
                declarations.guardian_consent_document
              }
              onChange={(document) =>
                onChange(
                  "declarations",
                  "guardian_consent_document",
                  document
                )
              }
              onUploadBusyChange={
                onUploadBusyChange
              }
            />

            <Question
              label={
                LEADER_CONTACT_AUTHORIZATION
              }
              required
              options={[
                ["yes", "Yes, I agree"],
              ]}
              {...field(
                "declarations",
                "leader_contact_authorized"
              )}
            />
          </section>
        )}
      </div>
    );
  }

  if (step === 7) {
    const videoUrl =
      typeof answers.video_presentation
        ?.video_url === "string"
        ? answers.video_presentation.video_url.trim()
        : "";

    return (
      <section
        aria-labelledby="video-title"
        className="space-y-6"
      >
        <div>
          <h2
            id="video-title"
            className="text-xl font-semibold text-green-900"
          >
            Paste your video link here
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            Record a short Loom video of no
            more than two minutes. Introduce
            yourself and explain why you would
            like to join the Light Training Centre.
          </p>
        </div>

        <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-700">
            <li>
              Record your introduction in
              your own words.
            </li>
            <li>
              Copy the Loom share link after
              your recording is ready.
            </li>
            <li>
              Paste it below and check that
              Admissions can open it.
            </li>
          </ol>
        </div>

        <Question
          label="Video presentation link"
          required
          type="url"
          maxLength={2048}
          placeholder="https://www.loom.com/share/your-video-id"
          hint="Use the Loom share link, rather than a link to your recording library. Maximum video length: 2 minutes."
          {...field(
            "video_presentation",
            "video_url"
          )}
        />

        {isValidVideoUrl(videoUrl) && (
          <VideoPreviewModal
            url={videoUrl}
            title="Your video presentation"
            buttonLabel="Preview your video"
          />
        )}
      </section>
    );
  }

  return null;
}