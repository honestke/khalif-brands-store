"use client";
export default function Oops() {
  return <main className="lost"><h1>Something went wrong</h1><p>It&apos;s on our side. Please try again in a moment.</p><button className="btn gold" onClick={() => location.reload()}>Try again</button></main>;
}
