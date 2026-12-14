
import { Inter, Exo_2 } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";
import "flag-icons/css/flag-icons.min.css";

// Body text
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Italic headings that echo the slanted logo
const exo = Exo_2({
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-exo",
  display: "swap",
});

export const metadata = {
  title: "FIN GT-Events",
  description: "Weekly tournaments and championship standings for Gran Turismo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${exo.variable}`}>
      <body>
        <Navbar />
        <div className="page-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}