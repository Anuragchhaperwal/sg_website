import type { Metadata } from "next";
import Image from "next/image";
import { ArrowIcon } from "@/components/arrow-icon";
import { SiteHeader } from "@/components/site-header";
import { getSitePageContent } from "@/lib/page-content";
import { SiteFooter } from "../site-footer";
import { ContactInquiryForm } from "./contact-inquiry-form";
import { ResumeInquiry } from "./resume-inquiry";
import styles from "./contact.module.css";

function Headline({ text }: { text: string }) {
  const [lead, accent] = text.split("*");

  return (
    <>
      {lead}
      {accent ? <em>{accent}</em> : null}
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePageContent("contact");
  return {
    title: page.title,
    description:
      "Talk with Samdani Marble Group about flooring materials for your next project. Contact our team in Chittorgarh and Kishangarh, Rajasthan.",
  };
}

export default async function ContactPage() {
  const page = await getSitePageContent("contact");

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main-content">
        <section className={styles.hero} aria-labelledby="contact-heading">
          <Image
            className={styles.heroImage}
            src="/images/about-interior.webp"
            alt=""
            fill
            priority
            sizes="100vw"
          />
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>We&apos;d love to hear from you</p>
              <h1 className={styles.heroTitle} id="contact-heading">
                {page.heading}
              </h1>
              <p className={styles.heroDescription}>
                Tell us what you&apos;re imagining. We&apos;ll help you find
                flooring materials with the right character for your space.
              </p>
              <a className={styles.heroLink} href="#inquiry">
                Start an enquiry <ArrowIcon />
              </a>
            </div>
          </div>
        </section>

        <section
          className={styles.content}
          id="inquiry"
          aria-labelledby="inquiry-heading"
        >
          <div className={styles.contentInner}>
            <div className={styles.contactIntro}>
              <p className={styles.sectionLabel}>Get in touch</p>
              <h2 className={styles.sectionTitle} id="inquiry-heading">
                <Headline
                  text={page.sectionHeading ?? "A good place to *begin.*"}
                />
              </h2>
              <p className={styles.introText}>{page.sectionSubtitle}</p>

              <div className={styles.contactDetails}>
                <a className={styles.contactDetail} href="tel:+917300097005">
                  <span className={styles.detailLabel}>Call our team</span>
                  <span>+91 73000 97005</span>
                </a>
                <a
                  className={styles.contactDetail}
                  href="mailto:Info@samdanimarblegroup.com"
                >
                  <span className={styles.detailLabel}>Email us</span>
                  <span>Info@samdanimarblegroup.com</span>
                </a>
                <a
                  className={styles.contactDetail}
                  href="https://share.google/BRGwpBb6ELPa9TO2l"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className={styles.detailLabel}>Kishangarh store</span>
                  <span>View store location</span>
                </a>
                <a
                  className={styles.contactDetail}
                  href="https://maps.app.goo.gl/CoRgBujQsrQdz1Cg9"
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className={styles.detailLabel}>Chittorgarh store</span>
                  <span>View store location</span>
                </a>
              </div>
            </div>

            <div className={styles.formPanel}>
              <h3 className={styles.formHeading}>Tell us what you&apos;re planning.</h3>
              <p className={styles.formDescription}>
                Share a few details and we&apos;ll help you take the next step.
              </p>
              <ContactInquiryForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <ResumeInquiry />
    </>
  );
}
