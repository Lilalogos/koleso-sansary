import type { Metadata } from "next";
import { Manrope, Philosopher } from "next/font/google";
import { ManuscriptSheet } from "@/components/game/manuscript-sheet";
import "./globals.css";
import "./overrides.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const philosopher = Philosopher({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
  variable: "--font-philosopher",
});

export const metadata: Metadata = {
  title: "Колесо сансары",
  description:
    "Игра о перерождении по буддийскому канону: кубик, поля добродетели и омрачений, пять уделов и выход только в человеческой жизни.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${philosopher.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ManuscriptSheet>{children}</ManuscriptSheet>
      </body>
    </html>
  );
}
