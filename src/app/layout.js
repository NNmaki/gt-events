import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata = {
  title: "GT Events",
  description: "Weekly tournaments and championship standings for Gran Turismo",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <div className="page-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
