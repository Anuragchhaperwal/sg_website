import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Poppins } from "next/font/google";
import { WhatsAppLink } from "@/components/whatsapp-link";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://samdanigroup.com"),
  title: "Samdani Marble Group | Flooring Materials, Thoughtfully Chosen",
  description:
    "Explore Samdani Marble Group's collections of marble and flooring materials from Chittorgarh and Kishangarh, Rajasthan.",
  icons: {
    icon: [{ url: "/images/samdani-group-mark.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${cormorant.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        {children}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '2245443746350276');
            fbq('init', '1443967551282265');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2245443746350276&ev=PageView&noscript=1"
            alt=""
          />
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1443967551282265&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <WhatsAppLink />
      </body>
    </html>
  );
}
