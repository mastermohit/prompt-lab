import type { Metadata } from "next";
import { Bodoni_Moda, Figtree } from "next/font/google";
import { Studio } from "./studio";
import "./exact-date.css";

const display = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin", "latin-ext"] });
const text = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Your Exact Date",
  description: "Turn one date and one place into a print: the real weather, daylight, news and music of that day.",
};

export default function ExactDatePage() {
  return (
    <div className={`${display.variable} ${text.variable} xd`}>
      <Studio />
    </div>
  );
}
