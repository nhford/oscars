import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";
import "./globals.css";

const geist = localFont({
  src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
});
export const metadata = {
  title: "Noah Oscars",
  description:
    "Noah Ford’s annual movie awards, film diary and actor rankings.",
  icons: { icon: "/no.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved preference before the first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try {
          if (localStorage.getItem("noah-oscars-theme") === "light") {
            document.documentElement.dataset.theme = "light";
          }
        } catch {}`,
          }}
        />
      </head>
      <body className={geist.className}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
