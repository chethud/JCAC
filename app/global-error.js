"use client";
export default function ErrorPage({ reset }) {
  return (
    <html lang="en">
      <body
        style={{ padding: "10vw", background: "#faf6ed", color: "#441626" }}
      >
        <h1>JCAC · Something went wrong</h1>
        <button onClick={reset}>Try again</button> <a href="/">Return home</a>
      </body>
    </html>
  );
}
