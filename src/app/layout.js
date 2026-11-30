import { Inter_Tight, Spectral } from "next/font/google";
import "../styles/globals.css";
import "../styles/fonts.css";
import SiteLayout from "@/components/common/SiteLayout";
import { createRootMetadata } from "@/lib/seo";

// Site typefaces. To change one, swap it here: everything else reads the two
// CSS variables (--font-body for text, --font-wordmark for the logo).
const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const serif = Spectral({ subsets: ["latin"], weight: ["300", "500"], variable: "--font-wordmark", display: "swap" });

export const experimental = {
  viewTransition: true,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body suppressHydrationWarning>
        <SiteLayout>{children}</SiteLayout>
      </body>
    </html>
  );
}

export const metadata = createRootMetadata();
