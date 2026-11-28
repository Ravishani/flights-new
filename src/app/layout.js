
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Footer from "./layouts/footer";
import Header from "./layouts/header";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "Travel Website",
  description: "Explore amazing destinations and travel experiences.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />

        {children}

        <Footer />
      </body>
    </html>
  );
}
