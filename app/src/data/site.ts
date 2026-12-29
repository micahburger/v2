// All the homepage's content, transcribed from the live micahburger.com
// (Semplice) so the rebuild starts as a faithful copy. Copy in quotes below
// is the live site's own wording; only the first four featured projects
// are new.
//
// Company logos (public/img/logos), gathered 2026-11-06:
//   rentspree.svg, hudson-rouge.png   from each company's own site header
//   opendoor.svg, raytheon-technologies.svg   Wikimedia Commons (Opendoor's
//                        own site draws its logo in script; Raytheon
//                        Technologies is the name Micah worked under, the
//                        site is now RTX)
//   code-and-theory.svg  read out of codeandtheory.com's header in a browser
//                        (the site blocks scripted downloads), paths rounded
//   Tip or Skip and Hanson Digital have no logo source: both companies are
//   gone (hansondigital.com today is an unrelated SF print studio).
//
// Images live in public/img. Their sources, for when they need re-exporting:
//   logoquilt2024.png    ds-assets/logoquilt2024.png
// Carousel sets, all 16:9, resized to 1400px wide. Each starts on the frame
// the live page opens on (the -Gallery still), then the case-study screens:
//   lattice-1, -3, -5    prtfolio images/9, 4, 6.jpg
//   lattice-controls, -phones   Micah's own (2026-12-28), 1664x936 and used as
//                        they came, in place of -2 and -4. New names, so
//                        week-long image caches can't keep serving the old ones.
//   opendoor-1..6        ds-assets/projectslideshow4, 5, 6, 2, 3, 9
//   lincoln-1..5         Lincoln-Gallery, Lincoln13, 10, 14, 11-CaseStudy
//   infinity-1..4        Carrier-Gallery, Infinity-Therm-9, then -10 and -6
//                        (2026-11-11, from the case study's own images in
//                        public/img/infinity: the in-home and dark-mode
//                        shots)
//   bbc-1..3             BBC-Gallery, BBC-8, BBC-9
//   rockwell-1..4        Rockwell-Gallery, -3, -4, -5 (cropped from 4:3)
//   aba-1..6             Aba-Gallery, ABA-1, -8, -10, -13, -6
//   wwe-1..6             WWE-Gallery, WWE-1-1, -12, -10, -13, -9
//   bodega-*             screenshots of that live site (home page first, then
//                        artist pages), until real exports exist
//   rentspree-*          Micah's own exports (2026-12-28), 1920x1080 and used as
//                        they came. They replaced folio-1..4, screenshots of
//                        whole folio chapters whose text was too small to read
//                        at this size and whose own dots sat above the row's.
//   applicant-*          these three too (2026-12-28): Micah's own exports of
//                        the Applicant experience screens in Mineral, 1920x1080
//                        and used as they came. They replaced rental-hand and
//                        rental-2 and -3, which showed the old design. New names,
//                        so week-long image caches can't keep serving the old ones.

export type Slide = {
  src: string;
  alt: string;
  /** Where clicking this slide goes, when it isn't the row's own link (the
   *  Archive row, whose slides are each a different project). */
  href?: string;
};

export type Media = { kind: "image"; src: string; alt: string } | { kind: "carousel"; images: Slide[] };

export type Featured = {
  id: string;
  /** Linked inline at the start of the paragraph, as on the live site. */
  name: string;
  /** Everything after the name. Leading space included where the live copy
   *  runs straight on ("Lattice is…"), omitted where it doesn't. */
  rest: string;
  /** Omitted for a row that isn't one project (Archive): the name is then
   *  plain text and the links live in `group`. A path ("/project/…") is a
   *  case study on this site and opens in the same tab. */
  href?: string;
  /** Projects gathered into this row, linked inline after `rest`. */
  group?: { label: string; href: string }[];
  media: Media;
};

const slides = (prefix: string, count: number, alt: string): Media => ({
  kind: "carousel",
  images: Array.from({ length: count }, (_, i) => ({
    src: `/img/${prefix}-${i + 1}.jpg`,
    alt: `${alt}, ${i + 1} of ${count}`,
  })),
});

// Order (Micah, 2026-11-07): the 2026 folio leads, then the rental
// application, Lattice and Opendoor, then the rest as before, with the
// oldest four grouped into Archive. Corner Bodega is out for now; its entry
// and images (bodega-1..3) are kept below / in public/img for when it
// comes back.
export const featured: Featured[] = [
  {
    // Was the "2026 Mini portfolio" row, linking out to the folio's own
    // site. Since 2026-11-10 the same four chapters are a case study here
    // (/project/rentspree), so the row opens that in place and is named for
    // it; the Applicant experience row below is the long read on the first.
    id: "rentspree",
    name: "RentSpree",
    rest: " Renting a home involves more than filling out an application. It’s a series of decisions, conversations, and handoffs between agents, landlords, and renters. I redesigned how those experiences connect, from the first invitation to screening and follow-up.",
    href: "/project/rentspree",
    // Listed by hand so each slide can say what it shows.
    media: {
      kind: "carousel",
      images: [
        { src: "/img/rentspree-request.webp", alt: "Inviting a first applicant, beside a home’s list of applicants" },
        { src: "/img/rentspree-messages.webp", alt: "The Messages inbox on a phone, beside a conversation with a lead and the home it’s about" },
        { src: "/img/rentspree-assistant.png", alt: "The Rental Assistant asking how it can help, with three places to start" },
      ],
    },
  },
  {
    // Named for the page it opens (retitled 2026-11-10) and for the
    // RentSpree chapter that leads into it, so the one project has one name
    // everywhere. Since 2026-11-11 the page lives here, as static files in
    // public/project/applicant-experience (it was its own site at
    // applicants.micahburger.com, which now redirects), so it opens in
    // place like the other case studies. The trailing slash matters: the
    // page's css/, js/ and img/ links are relative to it.
    id: "applicant-experience",
    name: "Applicant experience",
    rest: " RentSpree’s core business depends on renters finishing their applications. Yet renters weren’t always sure where they stood or whether their application had gone through. I redesigned the experience to give them a clearer sense of progress and more control over what they share.",
    href: "/project/applicant-experience/",
    // Listed by hand so each slide can say what it shows.
    media: {
      kind: "carousel",
      images: [
        { src: "/img/applicant-overview.jpg", alt: "The application overview for 789 Birch Blvd, Unit 8, with a photo of the home" },
        { src: "/img/applicant-review.jpg", alt: "The four steps of the application, beside the review of what the applicant entered" },
        { src: "/img/applicant-payment.jpg", alt: "Confirm and pay, with a note that paying starts the reports and submitting comes later" },
      ],
    },
  },
  {
    id: "lattice",
    name: "Lattice",
    rest: " is an interactive design explorer for shaping digital art direction. Mix typography, color, layout, spacing, and content to create live compositions, with a Creative Guide that explains the thinking behind each choice.",
    href: "https://lattice2026.micahburger.com/",
    // Listed by hand so each slide can say what it shows.
    media: {
      kind: "carousel",
      images: [
        { src: "/img/lattice-1.jpg", alt: "The Lattice name over a faded grid of its layouts" },
        { src: "/img/lattice-controls.jpg", alt: "Design Controls open on Atmosphere, seven color moods with Soft Clay picked, beside a sunlit wood and glass living room" },
        { src: "/img/lattice-3.jpg", alt: "A dark editorial homepage, A Quiet Life. Well Made., made in Lattice" },
        { src: "/img/lattice-phones.jpg", alt: "Two Lattice compositions on phones: a cream one in a serif and a dark green one in a sans" },
        { src: "/img/lattice-5.jpg", alt: "One composition in two directions, light and dark green, beside the layout controls" },
      ],
    },
  },
  {
    id: "opendoor",
    name: "Opendoor",
    // Follows the case study's opening (revised 2026-11-10).
    rest: " was adding ‘List with Opendoor’ alongside its cash offer. I led the redesign of the seller experience so sellers could compare the two options, understand their offer, and know what would happen next.",
    // The v2 case study (components/CaseStudy.tsx), the first one built here.
    href: "/project/opendoor",
    media: slides("opendoor", 6, "Opendoor seller experience"),
  },
  {
    id: "lincoln",
    name: "Lincoln.com",
    // Follows the case study's opening, like Opendoor's (2026-11-11).
    rest: " needed a new way to introduce shoppers to Lincoln’s luxury lineup. I redesigned Build and Price, one of the most visited parts of the site, so shoppers could configure and price their own Lincoln on any screen.",
    // The v2 case study since 2026-11-11 (was the live Semplice page).
    href: "/project/lincoln",
    media: slides("lincoln", 5, "Lincoln Build and Price"),
  },
  {
    id: "infinity",
    name: "Infinity Thermostat",
    rest: " I led the creative team that redesigned the app and wall controller for Infinity, Carrier’s premium smart home system, so homeowners could easily install, monitor and manage their system and their energy use.",
    // The v2 case study since 2026-11-11 (was the live Semplice page).
    href: "/project/infinity",
    media: slides("infinity", 4, "Infinity thermostat and app"),
  },
  {
    // The older case studies, gathered (Micah, 2026-11-07: "time to figure
    // out how to group" them). Since 2026-11-11 they live on one page here,
    // /project/archive, as previews, and the old WordPress pages are being
    // retired: the name opens the Archive, each client opens its own
    // project there (/project/archive#<slug>, already expanded), and so does
    // each slide. Collins Aerospace (FPO) joined them then; it was an
    // unlisted page on the old site. Only each one's first image
    // (wwe-1 etc.) stays in public/img, for these slides; the Archive has
    // its own in public/img/archive. Listed newest first, the Archive's own order
    // (2022, 2017, 2016, 2015, 2015).
    id: "archive",
    name: "Archive",
    rest: " Earlier work for ",
    href: "/project/archive",
    group: [
      { label: "Collins Aerospace", href: "/project/archive#fpo" },
      { label: "WWE", href: "/project/archive#wwe" },
      { label: "the American Bar Association", href: "/project/archive#aba" },
      { label: "BBC News", href: "/project/archive#bbc" },
      { label: "Rockwell Group", href: "/project/archive#rockwell" },
    ],
    media: {
      kind: "carousel",
      images: [
        { src: "/img/fpo-1.jpg", alt: "Collins Aerospace Flight Profile Optimizer", href: "/project/archive#fpo" },
        { src: "/img/wwe-1.jpg", alt: "WWE.com redesign", href: "/project/archive#wwe" },
        { src: "/img/aba-1.jpg", alt: "American Bar Association design language", href: "/project/archive#aba" },
        { src: "/img/bbc-1.jpg", alt: "BBC News Stream", href: "/project/archive#bbc" },
        { src: "/img/rockwell-1.jpg", alt: "Rockwell Group hospitality portfolio", href: "/project/archive#rockwell" },
      ],
    },
  },
];

/** Off the page for now (see the order note above). */
export const parked: Featured[] = [
  {
    id: "corner-bodega",
    name: "Corner Bodega",
    rest: " is a zine and print publisher founded in New York and LA in 2019. A rebuild of its shop and artist pages as a fast, static site.",
    href: "https://cornerbodega.micahburger.com",
    media: slides("bodega", 3, "Corner Bodega"),
  },
];

/**
 * The Select Clients logos, in display order (four to a row). Most are cut
 * out of logoquilt2024.png, the single image the live site uses: `quilt`
 * is the logo's position in that image, left to right, top to bottom
 * (0 Opendoor … 11 American Express). Logos added since have their own
 * file instead (`src`), flattened to the quilt's one colour by CSS.
 */
export type ClientLogo = { name: string } & ({ quilt: number } | { src: string });

export const clients: ClientLogo[] = [
  { name: "RentSpree", src: "/img/logos/rentspree.svg" },
  { name: "Opendoor", quilt: 0 },
  // Carrier: one-colour version of Wikimedia Commons' "Logo of the Carrier
  // Corporation.svg", the script cut out of the oval (see the file).
  { name: "Carrier", src: "/img/logos/carrier.svg" },
  { name: "Comcast", quilt: 1 },
  { name: "American Bar Association", quilt: 2 },
  { name: "BBC News", quilt: 3 },
  { name: "Vanity Fair", quilt: 4 },
  { name: "WWE", quilt: 5 },
  { name: "Lincoln", quilt: 6 },
  { name: "New York State", quilt: 7 },
  { name: "MIT Sloan School of Management", quilt: 8 },
  { name: "Tory Burch", quilt: 9 },
  { name: "Collins Aerospace", quilt: 10 },
  { name: "American Express", quilt: 11 },
];

export type Job = {
  /** As displayed: the live site sets these in capitals. */
  company: string;
  /** The company in ordinary case, for the Resume take, which sets it as a
   *  small line over the role the way the 2026 folio's resume does. */
  name: string;
  role: string;
  dates: string;
  location: string;
  href?: string;
  /** Logo for the hover card, from public/img/logos. Any colours in the
   *  file are flattened to black by CSS, so official colour files are fine.
   *  Without one, the card sets the company name in type instead. */
  logo?: string;
  /** The rounded app-icon tile from the 2026 folio's resume
   *  (public/img/workhistory), used by the Resume take. The folio had five;
   *  Hanson's is its "h." from hansoninc.com and Tip or Skip's is made up,
   *  both white on black to sit with Hudson Rouge and Code & Theory. */
  tile: string;
  /** For the timeline: ISO year-month, `null` for current. */
  start: string;
  end: string | null;
};

export const jobs: Job[] = [
  { company: "RENTSPREE", name: "RentSpree", tile: "/img/workhistory/rentspree.png", logo: "/img/logos/rentspree.svg", role: "Sr. Staff Product Designer", dates: "Mar 2025 - Present", location: "New York, NY", href: "https://www.rentspree.com/", start: "2025-03", end: null },
  { company: "OPENDOOR", name: "Opendoor", tile: "/img/workhistory/opendoor.png", logo: "/img/logos/opendoor.svg", role: "Staff Product Designer", dates: "Feb 2022 - Dec 2024", location: "Los Angeles, CA", href: "https://www.opendoor.com/", start: "2022-02", end: "2024-12" },
  { company: "RAYTHEON TECHNOLOGY", name: "Raytheon Technologies", tile: "/img/workhistory/raytheon.png", logo: "/img/logos/raytheon-technologies.svg", role: "Product Design Manager", dates: "Sept 2018 - Jan 2022", location: "Brooklyn, New York", href: "https://www.rtx.com/", start: "2018-09", end: "2022-01" },
  { company: "HUDSON ROUGE", name: "Hudson Rouge", tile: "/img/workhistory/hudson-rouge.png", logo: "/img/logos/hudson-rouge.png", role: "Design Director", dates: "Apr 2017 - Sept 2018", location: "NYC, New York", href: "https://www.hudsonrouge.com/", start: "2017-04", end: "2018-09" },
  { company: "CODE & THEORY", name: "Code & Theory", tile: "/img/workhistory/code-and-theory.png", logo: "/img/logos/code-and-theory.svg", role: "Senior Product Design", dates: "Feb 2013 - Mar 2017", location: "NYC, New York", href: "https://www.codeandtheory.com/", start: "2013-02", end: "2017-03" },
  { company: "TIP OR SKIP (START UP)", name: "Tip or Skip", tile: "/img/workhistory/tip-or-skip.svg", role: "Founding Designer", dates: "April 2012 - Feb 2013", location: "NYC, New York", start: "2012-04", end: "2013-02" },
  { company: "HANSON DIGITAL", name: "Hanson Digital", tile: "/img/workhistory/hanson.svg", role: "Product Designer", dates: "Aug 2010 - Apr 2012", location: "Maumee, Ohio", href: "https://hansoninc.com/work", start: "2010-08", end: "2012-04" },
];

/** The hero line under the name. Here rather than in App.tsx since
 *  2026-12-07, so the reading copy and llms.txt (data/reading.ts) say the
 *  same thing the page does. */
export const statement =
  "Dedicated to transforming platforms and products into intuitive, engaging experiences that put customers at the center.";

export const contact = {
  email: "micahmicahdesign@gmail.com",
  linkedin: "https://www.linkedin.com/in/micahburger/",
};

// Illustration dropped with its footer link (Micah, 2026-11-07).
export const disciplines = [
  "Product Design",
  "Interaction Design",
  "Art Direction",
  "Creative Strategy",
];

/** Footer links. Shop is Corner Bodega's own site now, and Illustration
 *  was dropped (Micah, 2026-11-07). Everything but Home leaves for another
 *  site, so those open in a new tab, like the featured projects. `event`
 *  is the Umami event a click sends (analytics.ts); the contact sentence's
 *  LinkedIn link sends the same one. */
export const footerLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "https://cornerbodega.pub/", external: true },
  { label: "Insta", href: "https://www.instagram.com/micahburger/", external: true },
  { label: "LinkedIn", href: contact.linkedin, external: true, event: "LinkedIn click" },
];
