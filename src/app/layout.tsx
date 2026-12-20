import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://resortexotika.dpdns.org"),
  title: "Resort Exotika, Kota | 50 AC Rooms, Marriage Garden & Banquet",
  description:
    "Best for hotel stays and marriage parties in Kunadi, Kota. 50 AC rooms (Deluxe Double & Luxury Triple Occupancy) from ₹1,200 to ₹4,000 + GST. Directed by Dr. Jeetendra Gautam Bhandari.",
  keywords: [
    "Resort Exotika Kota",
    "Exotika Express Resort",
    "Marriage Garden Kota",
    "Hotel near Allen Kunadi Kota",
    "Wedding Venue Kota Rajasthan",
  ],
  openGraph: {
    title: "Resort Exotika, Kota | 50 Rooms & Grand Marriage Garden",
    description:
      "50 AC rooms starting ₹1,200 to ₹4,000 + GST. Best for hotel stays and marriage parties in Kota.",
    images: ["/images/real/hotel-exotika.jpeg"],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Resort",
    name: "Resort Exotika",
    description:
      "3-star resort and Marriage & Events Garden in Kunadi, Kota, Rajasthan featuring 50 AC rooms and AC Banquet Hall.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Near Allen Coaching Institute, Bundi Road, Kunadi",
      addressLocality: "Kota",
      addressRegion: "Rajasthan",
      postalCode: "324008",
      addressCountry: "IN",
    },
    telephone: "+91-6376564238",
    email: "resortexotika@gmail.com",
    hasMap: "https://maps.app.goo.gl/D9zidSygnhv7MSBZ9",
    geo: {
      "@type": "GeoCoordinates",
      latitude: 25.203017,
      longitude: 75.836154,
    },
    numberOfRooms: 50,
    image: "/images/real/hotel-exotika.jpeg",
  };

  return (
    <html lang="en" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#d4a359]/30 selection:text-[#0f2e24]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
