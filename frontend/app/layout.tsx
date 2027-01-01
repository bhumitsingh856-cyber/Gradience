import "./globals.css";
import "./lab.css";
import "./reader.css";
import "./publication.css";
import "./studio.css";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { Shell } from "@/components/layout/Shell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "Gradience — Visual Machine Learning & Deep Learning Studio",
  description:
    "Master machine learning and deep learning through interactive visualizations, architecture walkthroughs, real Python & PyTorch code, and guided projects.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
