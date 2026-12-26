"use client";
// Put this file at src/components/CalculatorLoader.tsx

import dynamic from "next/dynamic";

// The calculator reads saved data from the browser, so it only runs in the browser.
const Calculator = dynamic(() => import("./Calculator"), {
  ssr: false,
  loading: () => <p className="py-8 text-sm text-gray-600">Loading the calculator...</p>,
});

export default function CalculatorLoader() {
  return <Calculator />;
}