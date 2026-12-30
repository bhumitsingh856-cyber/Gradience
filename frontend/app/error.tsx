"use client";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main className="wrap stack page">
      <h1>Something interrupted this lesson.</h1>
      <p>Saved experiments remain on this device.</p>
      <button className="btn outlineBtn" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
