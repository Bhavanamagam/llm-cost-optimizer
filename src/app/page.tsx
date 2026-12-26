// Replace the whole contents of src/app/page.tsx with this file.
// This page is rendered on the server, so the heading and text are visible to
// search engines and link previews. Only the calculator runs in the browser.

import CalculatorLoader from "@/components/CalculatorLoader";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-5xl px-4 pt-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">LLM Cost Optimizer</h1>
          <p className="mt-2 max-w-2xl text-gray-600">
            Tell us how you use AI APIs. We calculate what you pay today and how much you could save, using
            official list prices and plain math. No AI is used in the calculation.
          </p>
        </header>
      </div>
      <CalculatorLoader />
    </main>
  );
}
