import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { course, theme } from "@/content/course.config";
import { ui } from "@/content/ui";
import { PlayerBadge } from "@/components/PlayerBadge";
import { A11yMenu } from "@/components/A11yMenu";
import { VoiceHelper } from "@/components/VoiceHelper";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: `${course.code} · ${course.title}`,
  description: course.description,
  icons: { icon: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${course.logo}</text></svg>`)}` },
  appleWebApp: { capable: true, title: course.code, statusBarStyle: "default" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: theme.header,
};

const themeCss = `:root:not(.high-contrast){--brand:${theme.brand};--brand-2:${theme.brandLight};--brand-soft:${theme.brandSoft};--sky:${theme.brandSoft};--navy:${theme.header};--navy-2:${theme.headerHover}}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={course.lang} dir={course.dir} className={`${sans.variable} ${mono.variable}`}>
      <body>
        <style>{themeCss}</style>
        <a href="#main" className="skip">{ui.skip}</a>
        <header className="top" data-noread>
          <Link href="/" className="brand" aria-label={`${course.code} home`}>
            <span className="logo" aria-hidden>{course.logo}</span>
            <span className="brand-text">
              <span className="brand-code">{course.code}</span>
              <span className="brand-title">{course.title}</span>
            </span>
          </Link>
          <nav className="top-nav" aria-label="Main">
            <Link href="/" className="top-btn"><span aria-hidden>🗺️</span><span className="top-btn-label">{ui.units}</span></Link>
            <Link href="/cheatsheets" className="top-btn"><span aria-hidden>📄</span><span className="top-btn-label">{ui.cheatSheets}</span></Link>
            <A11yMenu />
            <PlayerBadge />
          </nav>
        </header>
        {children}
        <VoiceHelper />
      </body>
    </html>
  );
}
