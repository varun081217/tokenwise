
export default function Home() {
  return (
    <main className="min-h-screen bg-[#0B1120] text-white">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold text-emerald-400">
          TokenWise
        </h1>

        <a
          href="#analyzer"
          className="rounded-lg bg-emerald-500 px-5 py-2 font-semibold text-white hover:bg-emerald-600"
        >
          Get Started
        </a>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <p className="mb-5 font-semibold text-emerald-400">
          INTELLIGENT LLM COST OPTIMIZATION
        </p>

        <h2 className="text-5xl font-bold leading-tight md:text-7xl">
          Stop Overpaying
          <br />
          For AI.
        </h2>

        <p className="mx-auto mt-7 max-w-2xl text-lg text-gray-400">
          Analyze your AI workload, discover cheaper models,
          and reduce your LLM API expenses without
          compromising quality.
        </p>

        <a
          href="#analyzer"
          className="mt-10 inline-block rounded-xl bg-emerald-500 px-8 py-4 font-bold hover:bg-emerald-600"
        >
          Analyze My AI Costs →
        </a>
      </section>

      <section className="mx-auto grid max-w-4xl gap-5 px-6 pb-20 md:grid-cols-3">
        {[
          ["01", "Analyze", "Understand your current API usage."],
          ["02", "Optimize", "Discover cheaper model alternatives."],
          ["03", "Save", "Calculate your potential savings."],
        ].map(([number, title, description]) => (
          <div
            key={number}
            className="rounded-xl border border-gray-800 bg-[#131D30] p-6"
          >
            <p className="text-emerald-400">{number}</p>
            <h3 className="mt-4 text-xl font-bold">{title}</h3>
            <p className="mt-2 text-sm text-gray-400">
              {description}
            </p>
          </div>
        ))}
      </section>

      <section
        id="analyzer"
        className="mx-auto max-w-3xl px-6 py-20 text-center"
      >
        <h2 className="text-3xl font-bold">
          Ready to optimize your AI spending?
        </h2>
        <p className="mt-4 text-gray-400">
          Your workload analyzer will be available here.
        </p>
      </section>

      <footer className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">
        © 2026 TokenWise. Built for smarter AI spending.
      </footer>
    </main>
  );
}
