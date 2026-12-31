import { Link } from "react-router-dom";
import whatsappQr from "../../assets/images/ltc-whatsapp-qr.png";

const contacts = {
  email: "admission@nigerialtc.org",
  phone: "+234 803 114 7057",
  phoneLink: "tel:+2348031147057",
  whatsapp: "https://wa.me/message/7UN7VN7UUIEMF1",
};

const focusClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-4";

export default function AdmissionsContact({
  showIntro = true,
}) {
  return (
    <div className="grid gap-8 rounded-3xl border border-green-100 bg-green-50 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-center">
      <div className="min-w-0">
        {showIntro && (
          <>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">
              Here to help
            </p>

            <h2 className="mt-4 font-serif text-3xl font-bold text-green-900">
              Have a question before you apply?
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600">
              For questions about eligibility, required documents,
              or the application process, contact the Nigeria Light
              Training Center Admissions Team by email, phone,
              or WhatsApp.
            </p>
          </>
        )}

        <address
          className={`${showIntro ? "mt-6" : ""} space-y-5 not-italic`}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-green-800">
              Email Admissions
            </p>

            <a
              href={`mailto:${contacts.email}`}
              className={`mt-1 inline-block break-all rounded text-base font-semibold text-green-900 underline decoration-green-900/30 underline-offset-4 hover:decoration-green-900 ${focusClass}`}
            >
              {contacts.email}
            </a>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-green-800">
              Call Admissions
            </p>

            <a
              href={contacts.phoneLink}
              className={`mt-1 inline-block rounded text-base font-semibold text-green-900 underline decoration-green-900/30 underline-offset-4 hover:decoration-green-900 ${focusClass}`}
            >
              {contacts.phone}
            </a>
          </div>
        </address>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={`mailto:${contacts.email}`}
            className={`inline-flex items-center justify-center rounded-full bg-green-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800 ${focusClass}`}
          >
            Email Admissions
          </a>

          <a
            href={contacts.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center rounded-full border border-green-800 px-6 py-3 text-sm font-semibold text-green-900 transition-colors hover:bg-white ${focusClass}`}
          >
            Chat on WhatsApp
            <span className="sr-only">
              {" "}(opens in a new tab)
            </span>
          </a>
        </div>

        <div className="mt-7 border-t border-green-900/15 pt-6">
          <p className="text-sm leading-7 text-slate-600">
            Looking for a quick answer? Read our frequently
            asked questions about campus life, eligibility,
            and the application process.
          </p>

          <Link
            to="/faq"
            className={`mt-4 inline-flex items-center gap-2 rounded-full border border-green-900/25 bg-white px-6 py-3 text-sm font-semibold text-green-900 transition-colors hover:bg-green-100 ${focusClass}`}
          >
            View frequently asked questions
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      <figure className="mx-auto w-full max-w-xs rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
        <p className="text-lg font-bold text-green-900">
          Connect on WhatsApp
        </p>

        <a
          href={contacts.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the Nigeria Light Training Center WhatsApp chat in a new tab"
          className={`mx-auto mt-4 block w-fit rounded-xl ${focusClass}`}
        >
          <img
            src={whatsappQr}
            alt="QR code for the Nigeria Light Training Center WhatsApp chat"
            width={220}
            height={220}
            loading="lazy"
            decoding="async"
            className="h-auto w-52 max-w-full"
          />
        </a>

        <figcaption className="mt-4 text-sm leading-6 text-slate-600">
          Scan with your phone’s camera or select Chat on
          WhatsApp to start a conversation.
        </figcaption>
      </figure>
    </div>
  );
}