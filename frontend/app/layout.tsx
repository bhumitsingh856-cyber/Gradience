import "./globals.css";
import "./lab.css";
import "./reader.css";
import "./publication.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Shell } from "@/components/layout/Shell";
export const metadata = {
  title: "Gradience — Interactive Machine Learning",
  description:
    "Learn machine learning by experimenting with real algorithms, equations and data.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={GeistSans.variable + " " + GeistMono.variable}
    >
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
