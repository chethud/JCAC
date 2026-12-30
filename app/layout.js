import "./cms.css";
export const metadata = {
  title: "JCAC · Content studio",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
