"use client";
import Link from 'next/link';
export default function ErrorPage({reset}) {
  return <main id="main-content" tabIndex={-1} role="alert" style={{maxWidth:560,margin:'16vh auto',padding:32}}>
    <h1>We couldn’t load this page</h1>
    <p>Please try again in a moment. Your saved cart stays on this device.</p>
    <button className="btn btn-primary" onClick={reset}>Try again</button>
    <p><Link href="/contact">Contact STELLARA</Link></p>
  </main>;
}
