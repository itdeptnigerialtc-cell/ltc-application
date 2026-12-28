export const STEP_TITLES = [
  "Personal information",
  "Church membership & leadership",
  "Missionary service & languages",
  "Personal reflection & goals",
  "Education & computer proficiency",
  "Clubs, commitment & consent",
  "Video presentation",
];

export const REFLECTION_INSTRUCTION =
  "Kindly provide thoughtful and sincere responses to the following questions. Please write in your own words without AI assistance.";

export const REFLECTION_QUESTIONS = [
  [
    "gifts_and_talents",
    "What gifts or talents do you feel God has given you?",
  ],
  [
    "mission_lessons",
    "What did you learn about yourself during your mission?",
  ],
  [
    "leadership_goals",
    "What type of leader do you hope to become?",
  ],
  [
    "challenges_to_overcome",
    "What specific challenges do you hope to overcome during your time at LTC?",
  ],
  [
    "current_goals",
    "What are your current goals for education, employment, or self-reliance?",
  ],
  [
    "efforts_toward_goals",
    "What efforts have you already made toward achieving these goals?",
  ],
  [
    "motivation",
    "Why do you want to participate in the LTC program?",
  ],
];

export const COMPUTER_PROFICIENCY_OPTIONS = [
  [
    "limited_skills",
    "No or limited computer skills",
  ],
  [
    "typing_15_wpm",
    "I can type at least 15 words per minute",
  ],
  [
    "pathway_pc101_103",
    "I have completed BYU-Pathway courses PC101–PC103",
  ],
  [
    "computer_training",
    "I have taken computer training classes",
  ],
  [
    "google_workspace",
    "I am comfortable using Google Workspace, including Docs and Sheets",
  ],
];

export const PHYSICAL_CLUB_OPTIONS = [
  ["football", "Football Club"],
  ["track_and_relay", "Track and Relay Club"],
  ["dancing", "Dancing Club"],
];

export const INTELLECTUAL_CLUB_OPTIONS = [
  ["reading_and_books", "Reading and Book Club"],
  ["media", "Media Club"],
  ["jet", "JET Club"],
  ["scripture", "Scripture Club"],
  ["art_and_craft", "Art and Craft Club"],
  [
    "music_and_performing_arts",
    "Music and Performing Arts Club",
  ],
  ["public_speaking", "Public Speaking Club"],
];

export const COMMITMENT_OPTIONS = [
  ["fully_committed", "Fully committed"],
  ["moderately_committed", "Moderately committed"],
  ["unsure", "Unsure"],
];

export const CERTIFICATE_STATUS_OPTIONS = [
  [
    "uploaded",
    "I will upload my Certificate of Mission Service Completion",
  ],
  [
    "not_issued",
    "My mission did not issue a certificate",
  ],
];

export const LEADER_CONTACT_AUTHORIZATION =
  "For evaluation and recommendation purposes, I authorize the LTC Admissions Team to contact my Bishop / Branch President, Stake / District President, and former Mission President.";

// The private bucket and its policies will be created
// during the Supabase update.
export const DOCUMENT_BUCKET = "application-documents";

export const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;
export const MAX_REFLECTION_LENGTH = 5000;

export const DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
];

// Legacy exports support existing review components and
// historical answers. The revised form will not display
// or validate practical skills questions.
export const SKILL_AREAS = [
  ["carpentry", "Carpentry"],
  ["masonry", "Masonry"],
  ["plumbing", "Plumbing"],
  ["electrical_solar", "Electrical / Solar Installation"],
  ["tiling_interlocking", "Tiling and Interlocking"],
  ["painting_screeding", "Painting and Screeding"],
  ["aluminum", "Aluminum Fabrication"],
  ["landscaping", "Landscaping"],
  ["deep_cleaning", "Deep Cleaning"],
  ["cafeteria", "Cafeteria"],
];

export const SKILL_RATINGS = [
  ["not_selected", "Not selected at this time"],
  [
    "willing_to_learn",
    "No experience, but willing to learn while serving",
  ],
  [
    "some_experience",
    "Little experience, looking for opportunity to improve",
  ],
  [
    "expert",
    "An expert and can teach others",
  ],
];

export function newAdditionalAnswers() {
  return {
    missionary_service: {
      mission_name: "",
      mission_president_name: "",
      mission_president_email: "",
      start_date: "",
      end_date: "",
      languages: "",
      certificate_status: "",
      certificate_document: null,
    },

    personal_reflection: Object.fromEntries(
      REFLECTION_QUESTIONS.map(([key]) => [key, ""])
    ),

    education: {
      current_student: "",
      next_session: "",
      computer_proficiency: [],
    },

    activity_interests: {
      physical_clubs: [],
      intellectual_clubs: [],
    },

    program_readiness: {
      participation_commitment: "",
      preparedness_rating: "",
      willing_to_relocate: "",
      needs_accommodation: "",
      accommodation_details: "",
    },

    declarations: {
      information_accurate: "",
      guardian_approval: "",
      guardian_consent_document: null,
      leader_contact_authorized: "",
    },

    video_presentation: {
      video_url: "",
    },

    // Retained for historical records and older components.
    skills_interests: Object.fromEntries(
      SKILL_AREAS.map(([key]) => [
        key,
        "not_selected",
      ])
    ),
  };
}

function isObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function text(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function validEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      value.trim()
    )
  );
}

function validDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function validSelection(values, options) {
  return (
    Array.isArray(values) &&
    values.length > 0 &&
    new Set(values).size === values.length &&
    values.every((value) =>
      options.some(([key]) => key === value)
    )
  );
}

export function restoreAdditionalAnswers(draft) {
  const defaults = newAdditionalAnswers();

  const restored = Object.fromEntries(
    Object.entries(defaults).map(
      ([section, values]) => [
        section,
        {
          ...values,
          ...(isObject(draft?.[section])
            ? draft[section]
            : {}),
        },
      ]
    )
  );

  // Copy the previous motivation answer only when the
  // new reflection field does not already exist.
  // An intentionally cleared new response stays empty.
  const savedReflection = isObject(
    draft?.personal_reflection
  )
    ? draft.personal_reflection
    : {};

  if (
    !Object.prototype.hasOwnProperty.call(
      savedReflection,
      "motivation"
    ) &&
    typeof draft?.program_readiness?.motivation ===
      "string"
  ) {
    restored.personal_reflection.motivation =
      draft.program_readiness.motivation;
  }

  if (
    restored.education.current_student === "no"
  ) {
    restored.education.next_session = "N/A";
  }

  return restored;
}

export function updateAdditionalAnswer(
  current,
  section,
  name,
  value
) {
  const next = {
    ...current[section],
    [name]: value,
  };

  if (
    section === "education" &&
    name === "current_student"
  ) {
    next.next_session =
      value === "no" ? "N/A" : "";
  }

  if (
    section === "education" &&
    name === "computer_proficiency" &&
    Array.isArray(value)
  ) {
    const previous = Array.isArray(
      current.education?.computer_proficiency
    )
      ? current.education.computer_proficiency
      : [];

    const addedLimited =
      value.includes("limited_skills") &&
      !previous.includes("limited_skills");

    const selected = addedLimited
      ? ["limited_skills"]
      : value.length > 1
        ? value.filter(
            (item) => item !== "limited_skills"
          )
        : value;

    next.computer_proficiency = [
      ...new Set(selected),
    ];
  }

  if (
    section === "program_readiness" &&
    name === "needs_accommodation" &&
    value !== "yes"
  ) {
    next.accommodation_details = "";
  }

  // Preserve document references when answers change.
  // The upload component handles replacing stored files.
  return {
    ...current,
    [section]: next,
  };
}

export function toggleAdditionalChoice(
  current,
  section,
  name,
  option,
  checked
) {
  const previous = Array.isArray(
    current[section]?.[name]
  )
    ? current[section][name]
    : [];

  const values = checked
    ? [...new Set([...previous, option])]
    : previous.filter(
        (item) => item !== option
      );

  return updateAdditionalAnswer(
    current,
    section,
    name,
    values
  );
}

export function validateDocumentFile(file) {
  if (!file) {
    return "Choose a file to upload.";
  }

  if (
    !DOCUMENT_MIME_TYPES.includes(file.type)
  ) {
    return "Choose a PDF, JPG, or PNG file.";
  }

  if (
    !Number.isInteger(file.size) ||
    file.size <= 0 ||
    file.size > MAX_DOCUMENT_SIZE
  ) {
    return "Choose a non-empty file no larger than 5 MB.";
  }

  return "";
}

// Document metadata format:
//
// {
//   path: "USER_UUID/mission_certificate/FILE_UUID.pdf",
//   file_name: "mission-certificate.pdf",
//   mime_type: "application/pdf",
//   size: 12345
// }
//
// For parent/guardian consent, the middle folder is
// guardian_consent.
//
// This checks metadata only. Supabase must also verify
// ownership, file existence, and access permissions.
export function isUploadedDocument(
  document,
  kind
) {
  if (
    !isObject(document) ||
    ![
      "mission_certificate",
      "guardian_consent",
    ].includes(kind)
  ) {
    return false;
  }

  if (
    !text(document.file_name) ||
    document.file_name.length > 255
  ) {
    return false;
  }

  if (
    !DOCUMENT_MIME_TYPES.includes(
      document.mime_type
    )
  ) {
    return false;
  }

  if (
    !Number.isInteger(document.size) ||
    document.size <= 0 ||
    document.size > MAX_DOCUMENT_SIZE
  ) {
    return false;
  }

  if (
    typeof document.path !== "string"
  ) {
    return false;
  }

  const parts = document.path.split("/");

  const uuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const storedFile =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|jpeg|png)$/i;

  return (
    parts.length === 3 &&
    uuid.test(parts[0]) &&
    parts[1] === kind &&
    storedFile.test(parts[2])
  );
}

export function isValidVideoUrl(value) {
  try {
    if (typeof value !== "string") {
      return false;
    }

    const raw = value.trim();

    if (
      !raw ||
      raw.length > 2048 ||
      /\s/.test(raw)
    ) {
      return false;
    }

    const shareLinkPattern =
      /^https:\/\/(?:www\.)?loom\.com\/share\/[A-Za-z0-9_-]+\/?(?:[?#][^\s]*)?$/;

    if (!shareLinkPattern.test(raw)) {
      return false;
    }

    const url = new URL(raw);

    return (
      url.protocol === "https:" &&
      [
        "loom.com",
        "www.loom.com",
      ].includes(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port &&
      /^\/share\/[A-Za-z0-9_-]+\/?$/.test(
        url.pathname
      )
    );
  } catch {
    return false;
  }
}

export function validateAdditionalStep(
  step,
  answers,
  today
) {
  if (
    step < 3 ||
    step > STEP_TITLES.length
  ) {
    return "";
  }

  const data = isObject(answers)
    ? answers
    : {};

  if (step === 3) {
    const mission =
      data.missionary_service || {};

    if (
      !text(mission.mission_name) ||
      !text(mission.mission_president_name) ||
      !text(mission.languages)
    ) {
      return "Enter your mission name, Mission President’s name, and the languages you speak.";
    }

    if (
      !validEmail(
        mission.mission_president_email
      )
    ) {
      return "Enter a valid email address for your Mission President.";
    }

    if (
      !validDate(mission.start_date) ||
      !validDate(mission.end_date)
    ) {
      return "Enter valid mission start and end dates.";
    }

    if (
      mission.end_date < mission.start_date
    ) {
      return "Your mission end date cannot be before its start date.";
    }

    if (!validDate(today)) {
      return "Refresh the page so we can validate your mission dates.";
    }

    if (
      mission.start_date > today ||
      mission.end_date > today
    ) {
      return "For returned missionaries, mission dates cannot be in the future.";
    }

    if (
      !CERTIFICATE_STATUS_OPTIONS.some(
        ([key]) =>
          key === mission.certificate_status
      )
    ) {
      return "Upload your mission service certificate or indicate that your mission did not issue one.";
    }

    if (
      mission.certificate_status ===
        "uploaded" &&
      !isUploadedDocument(
        mission.certificate_document,
        "mission_certificate"
      )
    ) {
      return "Finish uploading a valid Certificate of Mission Service Completion before continuing.";
    }
  }

  if (step === 4) {
    const reflection =
      data.personal_reflection || {};

    for (
      const [key, label] of REFLECTION_QUESTIONS
    ) {
      if (!text(reflection[key])) {
        return `Please answer: ${label}`;
      }

      if (
        reflection[key].length >
        MAX_REFLECTION_LENGTH
      ) {
        return `Keep this response within ${MAX_REFLECTION_LENGTH} characters: ${label}`;
      }
    }
  }

  if (step === 5) {
    const education =
      data.education || {};

    if (
      !["yes", "no"].includes(
        education.current_student
      )
    ) {
      return "Please tell us whether you are a current BYU-Pathway Worldwide student.";
    }

    if (
      education.current_student === "yes" &&
      !["yes", "no"].includes(
        education.next_session
      )
    ) {
      return "Please answer whether you plan to enroll in the coming BYU-Pathway Worldwide block.";
    }

    if (
      education.current_student === "no" &&
      education.next_session !== "N/A"
    ) {
      return "Select your student status again to set the coming-block response to N/A.";
    }

    if (
      !validSelection(
        education.computer_proficiency,
        COMPUTER_PROFICIENCY_OPTIONS
      )
    ) {
      return "Select at least one computer proficiency option.";
    }

    if (
      education.computer_proficiency.includes(
        "limited_skills"
      ) &&
      education.computer_proficiency.length > 1
    ) {
      return "Select either no or limited computer skills, or the specific skills that apply.";
    }
  }

  if (step === 6) {
    const interests =
      data.activity_interests || {};

    const readiness =
      data.program_readiness || {};

    const declarations =
      data.declarations || {};

    if (
      !validSelection(
        interests.physical_clubs,
        PHYSICAL_CLUB_OPTIONS
      )
    ) {
      return "Select at least one physical activity club you are interested in joining.";
    }

    if (
      !validSelection(
        interests.intellectual_clubs,
        INTELLECTUAL_CLUB_OPTIONS
      )
    ) {
      return "Select at least one intellectual activity club you are interested in joining.";
    }

    if (
      !COMMITMENT_OPTIONS.some(
        ([key]) =>
          key ===
          readiness.participation_commitment
      )
    ) {
      return "Please select your level of commitment to participating in the program.";
    }

    if (
      !["string", "number"].includes(
        typeof readiness.preparedness_rating
      ) ||
      !/^[1-5]$/.test(
        String(readiness.preparedness_rating)
      )
    ) {
      return "Choose a preparedness rating from 1 to 5.";
    }

    if (
      !["yes", "no"].includes(
        readiness.willing_to_relocate
      )
    ) {
      return "Please tell us whether you can live on campus full-time throughout the three-month program.";
    }

    if (
      readiness.needs_accommodation &&
      !["yes", "no"].includes(
        readiness.needs_accommodation
      )
    ) {
      return "Choose Yes or No for accommodations, or leave it unanswered.";
    }

    if (
      readiness.needs_accommodation ===
        "yes" &&
      !text(readiness.accommodation_details)
    ) {
      return "Please describe the accommodation or support you need.";
    }

    if (
      typeof readiness.accommodation_details !==
        "string" ||
      readiness.accommodation_details.length >
        2000
    ) {
      return "Keep accommodation details within 2,000 characters.";
    }

    if (
      declarations.information_accurate !==
      "yes"
    ) {
      return "Please confirm that the information provided is accurate and complete before submitting.";
    }

    if (
      declarations.guardian_approval !==
      "yes"
    ) {
      return "Please obtain your parent’s or guardian’s approval before submitting your application.";
    }

    if (
      !isUploadedDocument(
        declarations.guardian_consent_document,
        "guardian_consent"
      )
    ) {
      return "Finish uploading your parent’s or guardian’s consent before continuing.";
    }

    if (
      declarations.leader_contact_authorized !==
      "yes"
    ) {
      return "Please confirm your authorization for Admissions to contact your Bishop / Branch President, Stake / District President, and former Mission President.";
    }
  }

  if (
    step === 7 &&
    !isValidVideoUrl(
      data.video_presentation?.video_url
    )
  ) {
    return "Paste a valid HTTPS Loom share link for your video presentation.";
  }

  return "";
}