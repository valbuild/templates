import type { Meta, StoryObj } from "@storybook/react";
import { TitleTextSection } from "./TitleTextSection";
import { ImageTextSection } from "./ImageTextSection";
import { HeroSection } from "./HeroSection";
import type { HeroSectionSchema } from "./heroSection.val";
import { CardGridSection } from "./CardGridSection";
import { MediaCarouselSection } from "./MediaCarouselSection";
import { AccordionSection } from "./AccordionSection";
import { CallToActionSection } from "./CallToActionSection";
import { TestimonialsSection } from "./TestimonialsSection";
import type { TestimonialsSectionSchema } from "./testimonialsSection.val";
import { LogoStripSection } from "./LogoStripSection";
import { StatsSection } from "./StatsSection";
import { StepsSection } from "./StepsSection";
import { PricingSection } from "./PricingSection";
import { TeamSection } from "./TeamSection";
import { ContactSection } from "./ContactSection";
import {
  avatars,
  logos,
  sampleImage,
  duskMedia,
  landscape,
  landscapeMedia,
  portrait,
  sampleProse,
  square,
  text,
} from "../../stories/fixtures";

const meta = {
  title: "Sections",
  parameters: { pad: false },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleText: Story = {
  render: () => (
    <TitleTextSection
      type="title-text"
      surface="default"
      title={text("This page is built using Val")}
      text={sampleProse}
      buttons={[
        {
          type: "external",
          label: text("Open Val Studio"),
          href: text("/val"),
          variant: "primary",
        },
        {
          type: "external",
          label: text("Read the docs"),
          href: text("https://val.build/docs"),
          variant: "secondary",
        },
      ]}
    />
  ),
};

export const TitleTextOnBrand: Story = {
  render: () => (
    <TitleTextSection
      type="title-text"
      surface="brand"
      title={text("How Val works")}
      text={sampleProse}
      buttons={[
        {
          type: "external",
          label: text("Val Admin"),
          href: text("https://admin.val.build"),
          variant: "primary",
        },
      ]}
    />
  ),
};

export const ImageText: Story = {
  render: () => (
    <ImageTextSection
      type="image-text"
      surface="muted"
      title={text("An image beside the text")}
      text={sampleProse}
      image={landscape}
      imageSide="left"
    />
  ),
};

const buttons: HeroSectionSchema["buttons"] = [
  {
    type: "external",
    label: text("Open Val Studio"),
    href: text("/val"),
    variant: "primary",
  },
  {
    type: "external",
    label: text("Read the docs"),
    href: text("https://val.build/docs"),
    variant: "secondary",
  },
];

/**
 * With a background video, from the video library: muted, looping, with the
 * library's poster until it plays. The text switches to light over it.
 */
export const Hero: Story = {
  render: () => (
    <HeroSection
      type="hero"
      eyebrow={text("Val Build")}
      title={text("Content as code, edited like a website")}
      intro={text(
        "Everything on this page lives in your repository, and every word can be changed in Val Studio.",
      )}
      buttons={buttons}
      background={duskMedia}
      surface="default"
    />
  ),
};

/** The same hero over an image. */
export const HeroOverImage: Story = {
  render: () => (
    <HeroSection
      type="hero"
      eyebrow={text("Val Build")}
      title={text("Content as code, edited like a website")}
      intro={null}
      buttons={buttons}
      background={landscapeMedia}
      surface="default"
    />
  ),
};

/** No background: the hero sits on its surface. Without buttons it is the minimal hero. */
export const HeroOnBrand: Story = {
  render: () => (
    <HeroSection
      type="hero"
      eyebrow={null}
      title={text("A hero on the brand surface")}
      intro={text("The same section with the background left empty.")}
      buttons={buttons}
      background={null}
      surface="brand"
    />
  ),
};

export const CardGrid: Story = {
  render: () => (
    <CardGridSection
      type="card-grid"
      eyebrow={text("Why Val")}
      title={text("A CMS that lives where your code does")}
      intro={null}
      columns="3"
      surface="default"
      cards={[landscape, square, portrait].map((image, index) => ({
        image,
        tag: text(["Local first", "Visual editing", "Themeable"][index]),
        title: text(
          [
            "Your content is in your repository",
            "Click the page to change it",
            "The look is content too",
          ][index],
        ),
        text: text(
          "Typed by schemas, reviewed in pull requests and versioned with Git.",
        ),
        link: {
          type: "external",
          label: text("Read more"),
          href: text("https://val.build/docs"),
        },
      }))}
    />
  ),
};

export const ImageOnTheRight: Story = {
  render: () => (
    <ImageTextSection
      type="image-text"
      surface="default"
      title={text("The image can go on either side")}
      text={sampleProse}
      image={square}
      imageSide="right"
    />
  ),
};

/** Scrolls by swipe, trackpad or keyboard; the buttons step one slide. */
export const MediaCarousel: Story = {
  render: () => (
    <MediaCarouselSection
      type="media-carousel"
      eyebrow={text("Gallery")}
      title={text("Images from the Studio")}
      intro={text(
        "Set a focal point once and it stays in frame however the layout crops it.",
      )}
      surface="muted"
      slides={[landscape, square, portrait, landscape].map((image, index) => ({
        image,
        caption: text(`Slide ${index + 1}`),
      }))}
    />
  ),
};

/** Native `<details>`: opens without JavaScript, one at a time if asked. */
export const Accordion: Story = {
  render: () => (
    <AccordionSection
      type="accordion"
      eyebrow={text("Questions")}
      title={text("Before you start")}
      intro={null}
      oneAtATime
      surface="default"
      items={[
        "Do I need an account to try Val?",
        "Where is the content stored?",
        "Can people who do not write code edit the site?",
      ].map((question) => ({ question: text(question), answer: sampleProse }))}
    />
  ),
};

const icon = (name: string) => sampleImage(`icon-${name}.svg`, 24, 24, "");

const start = {
  type: "external" as const,
  href: text("https://admin.val.build/new"),
};

/** Centered, on brand: the band that closes a page. */
export const CallToAction: Story = {
  render: () => (
    <CallToActionSection
      type="call-to-action"
      title={text("Ready to build your site?")}
      text={text("Start free. No card needed.")}
      buttons={[
        { ...start, label: text("Get started"), variant: "primary" },
        {
          type: "internal",
          href: text("/docs"),
          label: text("Read the docs"),
          variant: "secondary",
        },
      ]}
      layout="centered"
      surface="brand"
    />
  ),
};

/** Split: a slim band between sections. */
export const CallToActionSplit: Story = {
  render: () => (
    <CallToActionSection
      type="call-to-action"
      title={text("Want to see it on your own content?")}
      text={null}
      buttons={[{ ...start, label: text("Book a demo"), variant: "primary" }]}
      layout="split"
      surface="muted"
    />
  ),
};

const quotes: TestimonialsSectionSchema["testimonials"] = [
  {
    quote: text(
      "We moved our whole marketing site in a week, and the editors never had to touch Git.",
    ),
    name: text("Maja Lind"),
    role: text("Head of content"),
    company: text("Northwind"),
    photo: avatars[0] ?? null,
  },
  {
    quote: text(
      "The schemas mean nobody can break a page. That alone was worth the switch.",
    ),
    name: text("Jonas Eide"),
    role: text("Developer"),
    company: text("Fjord"),
    photo: avatars[1] ?? null,
  },
  {
    quote: text(
      "Reviewing content in pull requests felt odd for a day. Now I would not go back.",
    ),
    name: text("Sara Nilsen"),
    role: null,
    company: text("Lumen"),
    photo: null,
  },
  {
    quote: text(
      "Editing on the page itself is what sold it to the rest of the team.",
    ),
    name: text("Erik Moen"),
    role: text("Designer"),
    company: null,
    photo: avatars[2] ?? null,
  },
  {
    quote: text(
      "Fast pages, and the content is just files. Exactly what we wanted.",
    ),
    name: text("Ingrid Dahl"),
    role: text("CTO"),
    company: text("Kvarts"),
    photo: null,
  },
];

/** One quote: shown large and centred, whatever the layout says. */
export const TestimonialSingle: Story = {
  render: () => (
    <TestimonialsSection
      type="testimonials"
      eyebrow={null}
      title={text("What editors say")}
      intro={null}
      layout="grid"
      testimonials={quotes.slice(0, 1)}
      surface="muted"
    />
  ),
};

/** Grid: three columns, or two for two or four quotes. No photo: initials. */
export const TestimonialsGrid: Story = {
  render: () => (
    <TestimonialsSection
      type="testimonials"
      eyebrow={text("Customers")}
      title={text("What editors say")}
      intro={null}
      layout="grid"
      testimonials={quotes.slice(0, 3)}
      surface="default"
    />
  ),
};

export const TestimonialsCarousel: Story = {
  render: () => (
    <TestimonialsSection
      type="testimonials"
      eyebrow={null}
      title={text("Teams that switched")}
      intro={text("From agencies, shops and product teams.")}
      layout="carousel"
      testimonials={quotes}
      surface="default"
    />
  ),
};

/** Logos from the icon library: one colour, which follows the surface. */
export const LogoStrip: Story = {
  render: () => (
    <LogoStripSection
      type="logo-strip"
      eyebrow={null}
      title={text("Trusted by teams at")}
      intro={null}
      logos={logos.map((logo, index) => ({
        ...logo,
        href: index === 0 ? text("https://example.com") : null,
      }))}
      surface="default"
    />
  ),
};

/** No title, on inverse: the same logos switch colour. */
export const LogoStripUntitled: Story = {
  render: () => (
    <LogoStripSection
      type="logo-strip"
      eyebrow={null}
      title={null}
      intro={null}
      logos={logos.slice(0, 4).map((logo) => ({ ...logo, href: null }))}
      surface="inverse"
    />
  ),
};

/** Three numbers with no heading: a band between sections. */
export const Stats: Story = {
  render: () => (
    <StatsSection
      type="stats"
      eyebrow={null}
      title={null}
      intro={null}
      stats={[
        { value: text("120+"), label: text("Sites launched"), detail: null },
        {
          value: text("98%"),
          label: text("Editor satisfaction"),
          detail: text("Survey of 400 editors, 2026"),
        },
        { value: text("< 1 s"), label: text("Median page load"), detail: null },
      ]}
      surface="inverse"
    />
  ),
};

export const StatsWithTitle: Story = {
  render: () => (
    <StatsSection
      type="stats"
      eyebrow={text("In numbers")}
      title={text("A year of Val")}
      intro={null}
      stats={[
        { value: text("2.4M"), label: text("Edits saved"), detail: null },
        { value: text("14k"), label: text("Pull requests"), detail: null },
        { value: text("31"), label: text("Countries"), detail: null },
        { value: text("24/7"), label: text("Uptime monitoring"), detail: null },
      ]}
      surface="default"
    />
  ),
};

/** Row: short steps side by side, numbered by their order. */
export const Steps: Story = {
  render: () => (
    <StepsSection
      type="steps"
      eyebrow={text("How it works")}
      title={text("Live in three steps")}
      intro={null}
      layout="row"
      steps={[
        {
          title: text("Pick a template"),
          text: text("Start from a full site or a minimal one."),
          icon: null,
        },
        {
          title: text("Edit in the Studio"),
          text: text("Change text, images and pages where you see them."),
          icon: null,
        },
        {
          title: text("Publish"),
          text: text("Every change is a commit, reviewed like code."),
          icon: null,
        },
      ]}
      surface="default"
    />
  ),
};

/** List: one under the other, for steps with more to say. Icons replace numbers. */
export const StepsList: Story = {
  render: () => (
    <StepsSection
      type="steps"
      eyebrow={null}
      title={text("Your first week")}
      intro={text("What happens after you sign up.")}
      layout="list"
      steps={[
        {
          title: text("We set up your project"),
          text: text(
            "A repository, a preview for every branch, and the Studio at /val. You get an email when it is ready, usually within the hour.",
          ),
          icon: icon("spark"),
        },
        {
          title: text("Your editors get access"),
          text: text(
            "Invite them by email. They sign in with their own accounts, and nobody needs a GitHub login.",
          ),
          icon: icon("leaf"),
        },
        {
          title: text("You publish"),
          text: text(
            "Changes go live when they are merged. Roll one back like any other commit.",
          ),
          icon: icon("bolt"),
        },
      ]}
      surface="muted"
    />
  ),
};

/** Three plans, the middle one highlighted: it is drawn on the brand surface. */
export const Pricing: Story = {
  render: () => (
    <PricingSection
      type="pricing"
      eyebrow={null}
      title={text("Plans")}
      intro={text("Start free, upgrade when your team grows.")}
      plans={[
        {
          name: text("Hobby"),
          price: text("Free"),
          period: null,
          description: text("For one person and a side project."),
          features: [text("1 editor"), text("Unlimited pages")],
          button: { ...start, label: text("Start"), variant: "secondary" },
          highlight: null,
        },
        {
          name: text("Team"),
          price: text("€29"),
          period: text("per month"),
          description: text("For a team that publishes every week."),
          features: [
            text("10 editors"),
            text("Review before publish"),
            text("Custom domain"),
          ],
          button: { ...start, label: text("Start trial"), variant: "primary" },
          highlight: text("Most popular"),
        },
        {
          name: text("Enterprise"),
          price: text("Custom"),
          period: null,
          description: text("For many sites and many teams."),
          features: [text("SSO"), text("Support agreement"), text("Audit log")],
          button: {
            type: "internal",
            href: text("/contact"),
            label: text("Talk to us"),
            variant: "secondary",
          },
          highlight: null,
        },
      ]}
      note={text("Prices exclude VAT.")}
      surface="default"
    />
  ),
};

/** Four columns, names and roles: the big-team look. Missing photos: initials. */
export const Team: Story = {
  render: () => (
    <TeamSection
      type="team"
      eyebrow={null}
      title={text("The people behind it")}
      intro={null}
      columns="4"
      people={[
        ["Ada Hansen", "Editor"],
        ["Linus Berg", "Developer"],
        ["Maja Lind", "Design"],
        ["Jonas Eide", "Support"],
        ["Sara Nilsen", "Sales"],
        ["Erik Moen", "Operations"],
      ].map(([name, role], index) => ({
        name: text(name ?? ""),
        role: text(role ?? ""),
        photo: avatars[index] ?? null,
        bio: null,
        links: [],
      }))}
      surface="default"
    />
  ),
};

/** Three columns, with bios and links. */
export const TeamWithBios: Story = {
  render: () => (
    <TeamSection
      type="team"
      eyebrow={text("Team")}
      title={text("Who you will talk to")}
      intro={null}
      columns="3"
      people={[
        [
          "Ada Hansen",
          "Editor",
          "Writes about content, and about the code that holds it.",
        ],
        [
          "Linus Berg",
          "Developer",
          "Builds the site, and occasionally explains it.",
        ],
        [
          "Maja Lind",
          "Head of design",
          "Makes the theme, and the rules that keep it legible.",
        ],
      ].map(([name, role, bio], index) => ({
        name: text(name ?? ""),
        role: text(role ?? ""),
        photo: avatars[index] ?? null,
        bio: text(bio ?? ""),
        links: [
          {
            type: "external" as const,
            label: text("LinkedIn"),
            href: text("https://www.linkedin.com/"),
          },
          {
            type: "external" as const,
            label: text("Website"),
            href: text("https://example.com"),
          },
        ],
      }))}
      surface="muted"
    />
  ),
};

/** No image: address, contact and hours in three columns. */
export const Contact: Story = {
  render: () => (
    <ContactSection
      type="contact"
      eyebrow={null}
      title={text("Visit us")}
      intro={text("Drop by the office, or get in touch any other way.")}
      address={text("Storgata 1\n0155 Oslo\nNorway")}
      mapLink={text(
        "https://www.openstreetmap.org/search?query=Storgata%201%20Oslo",
      )}
      email={text("hello@example.com")}
      phone={text("+47 22 00 00 00")}
      hours={[
        { days: text("Mon–Fri"), time: text("09–17") },
        { days: text("Saturday"), time: text("10–14") },
        { days: text("Sunday"), time: text("Closed") },
      ]}
      image={null}
      surface="default"
    />
  ),
};

/** With an image: the details on the left, the image on the right. */
export const ContactWithImage: Story = {
  render: () => (
    <ContactSection
      type="contact"
      eyebrow={null}
      title={text("Find us")}
      intro={null}
      address={text("Storgata 1\n0155 Oslo")}
      mapLink={null}
      email={text("hello@example.com")}
      phone={null}
      hours={[{ days: text("Mon–Fri"), time: text("09–17") }]}
      image={landscape}
      surface="muted"
    />
  ),
};
