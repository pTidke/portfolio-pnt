import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { profile, readme, SITE_URL } from "@/lib/data";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

const title = `${profile.name} — ${profile.title}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: readme.tagline,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title,
    description: readme.tagline,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#06090f",
};

/* Who the page is about, in the form search engines read. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  url: SITE_URL,
  sameAs: [`https://${profile.github}`, `https://${profile.linkedin}`],
};

/* Runs before first paint: sets the saved theme, and notes what the first screen
   is: the opening, or somewhere other than the home screen. app/globals.css holds
   the page back to match. The site clears the note when it takes over. If its
   scripts are late or never come, everything is shown: after one second on the home
   screen, because the opening takes almost two more and has to be done within three,
   and after 2.5 elsewhere. In a background tab the wait starts when it is looked at. */
const beforePaint = `(function(){var d=document.documentElement.dataset;try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')d.theme=t;}catch(e){}var f=location.hash.length>1?'elsewhere':'opening';if(f=='opening'){try{if(sessionStorage.getItem('opened'))f=''}catch(e){}if(matchMedia('(prefers-reduced-motion: reduce)').matches)f=''}if(f){d.first=f;var v='visibilitychange',go=function(){if(document.hidden)return;document.removeEventListener(v,go);setTimeout(function(){delete d.first},f=='opening'?1000:2500)};document.addEventListener(v,go);go()}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plex.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
