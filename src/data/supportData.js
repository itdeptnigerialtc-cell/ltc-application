export const supportConfig = {
  // Add the confirmed Admissions contact details here.
  email: "",
  whatsappNumber: "", // International digits only, e.g. 234...
  phoneNumber: "", // International format, e.g. +234...
  officeHours: "",

  // Set to true only after confirming this schedule.
  scheduleConfirmed: false,

  cohorts: [
    { name: "Cohort 1", startDate: "2027-01-04" },
    { name: "Cohort 2", startDate: "2027-04-01" },
    { name: "Cohort 3", startDate: "2027-07-01" },
    { name: "Cohort 4", startDate: "2027-10-01" },
  ],
};

export const documentChecklist = [
  {
    id: "leader-details",
    label: "Priesthood leader contact details",
    description:
      "Names, email addresses, and phone or WhatsApp numbers for your Stake President, Bishop, and former Mission President.",
  },
  {
    id: "personal-photo",
    label: "Personal photograph",
    description: "A digital copy of an appropriate personal photo.",
  },
  {
    id: "mission-certificate",
    label: "Mission service certificate, if available",
    description:
      "If your mission did not issue one, your service can be verified through priesthood leader recommendations.",
  },
  {
    id: "introduction-video",
    label: "A short introduction video",
    description:
      "Prepare a Loom video of no more than two minutes introducing yourself and explaining why you should be considered for Nigeria LTC.",
  },
];

export const faqCategories = [
  { id: "all", label: "All questions" },
  { id: "programme", label: "Programme" },
  { id: "eligibility", label: "Eligibility" },
  { id: "application", label: "Application & documents" },
  { id: "leaders", label: "Leader input" },
];

export const faqs = [
  {
    id: "what-is-ltc",
    category: "programme",
    question: "What is the Nigeria Light Training Center?",
    paragraphs: [
      "The Nigeria Light Training Center is a Christ-centred residential learning community that helps YSA returned missionaries build spiritual strength, practical skills, leadership, and self-reliance.",
      "Nigeria LTC’s full programme vision is a nine-month residential scholarship experience. Check the published requirements for your chosen intake, as interim cohorts may have a different duration.",
    ],
  },
  {
    id: "residential",
    category: "programme",
    question: "Is the programme residential and full-time?",
    paragraphs: [
      "Yes. Accepted students live and participate on campus full-time for the duration of their cohort, taking part in spiritual, instructional, practical, and community activities.",
    ],
  },
  {
    id: "cohort-dates",
    category: "programme",
    question: "When do upcoming cohorts begin?",
    paragraphs: [
      "Nigeria LTC admits students in cohorts. Confirmed start dates are shown in the cohort information panel on this page. If dates are not yet published, contact Admissions before making travel or other commitments.",
    ],
  },
  {
    id: "eligibility",
    category: "eligibility",
    question: "Who is eligible to apply?",
    paragraphs: [
      "Admission prioritizes Young Single Adults who meet the following criteria:",
    ],
    bullets: [
      "Returned from full-time missionary service within the past two years.",
      "Demonstrate significant financial need, with higher priority given to those with limited or no family support, or who are the only Church member in their family.",
      "Have not received a Perpetual Education Fund (PEF) loan or the Taft-Benson Agricultural Scholarship.",
    ],
  },
  {
    id: "mission-exception",
    category: "eligibility",
    question: "I returned more than two years ago. Can I still apply?",
    paragraphs: [
      "Exceptions may be considered if you demonstrate significant financial need, do not yet have a clear self-reliance plan, and have not benefited from PEF or the Taft-Benson Agricultural Scholarship.",
      "You must also receive a strong recommendation from your Bishop and an endorsement from your Stake President. An exception is subject to Admissions review.",
    ],
  },
  {
    id: "computer-skills",
    category: "eligibility",
    question: "Do I need prior computer skills to apply?",
    paragraphs: [
      "No. Applicants of all computer skill levels, including those with limited or no prior experience, are welcome to apply.",
    ],
  },
  {
    id: "selection",
    category: "application",
    question: "How does the selection process work?",
    steps: [
      "Candidate identification through ecclesiastical leadership and YSA networks.",
      "Application submission.",
      "Ecclesiastical endorsement.",
      "Priesthood leader input.",
      "Evaluation.",
      "Final selection and invitation.",
    ],
  },
  {
    id: "documents",
    category: "application",
    question: "What should I prepare before applying?",
    paragraphs: [
      "Use the preparation checklist on this page to organize your information before starting.",
    ],
    bullets: documentChecklist.map(
      (item) => `${item.label}: ${item.description}`
    ),
  },
  {
    id: "missing-certificate",
    category: "application",
    question: "What if my mission did not issue a release certificate?",
    paragraphs: [
      "If your mission did not routinely provide a Certificate of Mission Service Completion, your missionary service can be verified through the priesthood leader recommendation process.",
    ],
  },
  {
    id: "ai-responses",
    category: "application",
    question: "Can I use AI to write my reflection and commitment answers?",
    paragraphs: [
      "No. Write your personal reflection and commitment responses sincerely in your own words, without AI assistance. Admissions wants to understand your own experiences, intentions, and commitment.",
    ],
  },
  {
    id: "leader-input",
    category: "leaders",
    question: "How will my priesthood leaders provide their input?",
    paragraphs: [
      "After you submit your application, the Admissions Department will email your former Mission President a short structured form.",
      "If your Mission President cannot be reached within the required timeframe, Admissions will contact your Stake President or Bishop instead to help avoid delaying your application.",
    ],
  },
];
