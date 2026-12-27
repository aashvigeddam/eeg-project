import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Detecting seizures in EEG recordings",
  description:
    "My seizure detector raised 7.6 false alarms an hour on later recordings of patients it had already seen and an average of 47 on patients it had never seen. A research project on how the test changes the score.",
};

export const viewport: Viewport = {
  themeColor: "#050B1C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600&display=swap"
        />
      </head>
      <body className="font-sans text-base">{children}</body>
    </html>
  );
}
