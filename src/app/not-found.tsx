import Link from "next/link";
export default function NotFound() {
  return <main className="lost"><img src="/logo.webp" alt="" width={158} height={180} /><h1>We can&apos;t find that page</h1><p>It may have moved, or the product has gone.</p><Link className="btn gold" href="/shop">See what we have</Link></main>;
}
