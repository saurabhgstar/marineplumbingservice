"use client";
export default function Err({ reset }: { reset: () => void }) {
  return <div className="lost"><div className="wrap"><h1>This page didn’t load</h1><p className="lead">Try again in a moment. If you need a plumber now, call <a href="tel:+17704268060">(770) 426-8060</a>.</p><button className="btn big" onClick={reset}>Try again</button></div></div>;
}
