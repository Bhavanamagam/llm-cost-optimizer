"use client";
// Replace the whole contents of src/app/page.tsx with this file.

import dynamic from "next/dynamic";

// The calculator reads saved data from the browser, so it only runs in the browser.
const Calculator = dynamic(() => import("@/components/Calculator"), {
  ssr: false,
  loading: () => <p className="p-8 text-sm text-gray-600">Loading...</p>,
});

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <Calculator />
    </main>
  );
}