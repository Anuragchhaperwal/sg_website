import Link from "next/link";
import Image from "next/image";
import { collections } from "@/lib/collections";
import { getSitePageContent } from "@/lib/page-content";
import { ArrowIcon } from "@/components/arrow-icon";
import footerStyles from "./footer.module.css";

function Headline({ text }: { text: string }) {
  const [lead, accent] = text.split("*");

  return (
    <>
      {lead}
      {accent ? <em>{accent}</em> : null}
    </>
  );
}

export async function SiteFooter() {
  const page = await getSitePageContent("home");

  return (
    <footer className={footerStyles.footer}>
      <div className={footerStyles.container}>
        <div className={footerStyles.intro}>
          <div>
            <p className={footerStyles.eyebrow}>Let&apos;s create together</p>
            <h2 className={footerStyles.title}>
              <Headline
                text={page.footerTitle ?? "Made by nature. *Made to last.*"}
              />
            </h2>
          </div>
          <a
            className={footerStyles.cta}
            href="mailto:Info@samdanimarblegroup.com"
          >
            Start a conversation <ArrowIcon />
          </a>
        </div>

        <div className={footerStyles.main}>
          <div className={footerStyles.identity}>
            <Link
              className={footerStyles.brand}
              href="/#home"
              aria-label="Samdani Marble Group, home"
            >
              <span className={footerStyles.brandLogoFrame}>
                <Image
                  className={footerStyles.brandLogo}
                  src="/images/samdani-group-logo.png"
                  width={500}
                  height={500}
                  sizes="296px"
                  alt=""
                />
              </span>
            </Link>
            <p className={footerStyles.description}>
              {page.footerSubtitle ??
                "Crafting timeless spaces with the beauty of flooring materials."}
            </p>
            <nav className={footerStyles.socials} aria-label="Social media">
              <a
                href="https://www.instagram.com/samdanigroup"
                target="_blank"
                rel="noreferrer"
              >
                Instagram <ArrowIcon />
              </a>
              <a
                href="https://www.linkedin.com/company/samdani-group/"
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn <ArrowIcon />
              </a>
            </nav>
          </div>

          <nav className={footerStyles.column} aria-label="Company links">
            <h3 className={footerStyles.columnTitle}>Explore</h3>
            <Link href="/#home">Home</Link>
            <Link href="/#about">Our story</Link>
            <Link href="/#materials">Collections</Link>
            <Link href="/contact">Contact us</Link>
          </nav>

          <nav className={footerStyles.column} aria-label="Stone collections">
            <h3 className={footerStyles.columnTitle}>Collections</h3>
            {collections.map((collection) => (
              <Link key={collection.name} href={collection.href}>
                {collection.name}
              </Link>
            ))}
          </nav>

          <address className={footerStyles.contact}>
            <h3 className={footerStyles.columnTitle}>Get in touch</h3>
            <a className={footerStyles.contactLink} href="tel:+917300097005">
              <span className={footerStyles.contactLabel}>Call us</span>
              <span>+91 73000 97005</span>
            </a>
            <a
              className={footerStyles.contactLink}
              href="mailto:Info@samdanimarblegroup.com"
            >
              <span className={footerStyles.contactLabel}>Email us</span>
              <span>Info@samdanimarblegroup.com</span>
            </a>
            <a
              className={footerStyles.contactLink}
              href="https://share.google/BRGwpBb6ELPa9TO2l"
              target="_blank"
              rel="noreferrer"
            >
              <span className={footerStyles.contactLabel}>Kishangarh store</span>
              <span>View store location</span>
            </a>
            <a
              className={footerStyles.contactLink}
              href="https://maps.app.goo.gl/CoRgBujQsrQdz1Cg9"
              target="_blank"
              rel="noreferrer"
            >
              <span className={footerStyles.contactLabel}>Chittorgarh store</span>
              <span>View store location</span>
            </a>
          </address>
        </div>

        <div className={footerStyles.bottom}>
          <p>&copy; Samdani Marble Group. All rights reserved.</p>
          <p>Flooring materials, thoughtfully sourced since 1994.</p>
          <Link className={footerStyles.backToTop} href="/#home">
            Back to top <ArrowIcon />
          </Link>
        </div>
      </div>
    </footer>
  );
}
