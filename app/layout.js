import "./cms.css";
export const metadata = {
  title: "JCAC · Content studio",
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
