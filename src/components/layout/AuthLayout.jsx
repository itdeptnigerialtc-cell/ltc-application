import PublicHeader from "./PublicHeader";

export default function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <div className="min-h-screen bg-green-50/50 font-sans text-slate-800">
      <PublicHeader />

      <main
        id="main-content"
        className="mx-auto max-w-lg px-4 pb-16 pt-36 sm:px-6"
      >
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
            {eyebrow}
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold text-ltc-green">
            {title}
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-600">
            {description}
          </p>

          {children}
        </div>
      </main>
    </div>
  );
}