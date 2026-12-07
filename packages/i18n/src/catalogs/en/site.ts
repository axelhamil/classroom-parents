import type { EnSiteCatalog } from "../../site-copy";

export default {
  meta: {
    title: "KeepUpKids: your children's school deadlines, from Google Classroom",
    description:
      "KeepUpKids reads your children's Google Classroom in read-only mode and reminds you before each test, homework, school trip or form to sign.",
    ogTitle: "KeepUpKids: every school deadline of your children",
    ogDescription:
      "The app reads Google Classroom for you, in read-only mode, and reminds you before each test, homework or school trip.",
    applicationDescription:
      "App for parents: reads each child's Google Classroom announcements and coursework in read-only mode, lists the deadlines week by week and sends a reminder before each one.",
    audience: "Parents of school pupils",
  },
  cta: "Continue with Google",
  headline: "KeepUpKids: your children's school deadlines, without missing one.",
  lead: "KeepUpKids helps parents keep track of their children's school deadlines by reading their children's Google Classroom in read-only mode: tests, homework, school trips and forms to sign, gathered in one week, with a reminder before each one. Free, for parents.",
  readOnly: "Read only: the app never writes anything in Classroom.",
  sample: {
    week: "This week",
    caption: "Example for two children, Léa and Malo.",
    lea: "Léa",
    malo: "Malo",
    fractions: "Test on fractions",
    swimming: "Swimming: swimsuit, cap and towel",
    museum: "Museum trip permission slip to sign",
    notification: {
      time: "now",
      title: "Tomorrow 8:30: test on fractions",
      body: "Léa still has tonight to revise.",
    },
  },
  proofs: {
    title: "In short",
    family: "All your children and all their classes in one week.",
    alerts: "A reminder on your phone before each deadline, at the time you choose.",
    readOnly: "Nothing is written in Classroom, no grade kept, no ads.",
  },
  googleData: {
    title: "What KeepUpKids does with your Google data",
    signIn:
      "Sign in with Google: your name, email address and profile photo are used to create your account.",
    classroom:
      "Google Classroom, read only: each child's courses, their teachers' announcements and their coursework, to list their deadlines and send you a reminder before each one.",
    neverWrite: "Nothing is ever written, posted or changed in Classroom.",
    neverSell:
      "This data is never sold, never used for advertising and never used to train artificial intelligence models.",
    aiReadsOnly:
      "AI only reads text: announcements, to extract their dates, and, when you ask, a document, a deadline you type or a translation. It never generates images, video, audio or any other media.",
    limitedUse:
      "KeepUpKids' use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.",
    policyLink: "Read the Google API Services User Data Policy",
    privacyLink: "Read our privacy policy",
  },
  faq: {
    title: "Frequently asked questions",
    blocked: {
      question: "What if the school blocks the app?",
      answer:
        "The app detects it when you add your child and gives you the exact message to send to the school so it can allow the app.",
      link: "The guide for the school's administrator (in French)",
    },
    data: {
      question: "What happens to my children's data?",
      answer:
        "To show the deadlines and remind parents, KeepUpKids keeps for each deadline its title, a short description, its category and its date; the passage of the announcement the date comes from (never more than 300 characters), with the sentence before it and the sentence after it (never more than 200 characters each), first names, email addresses, phone numbers and links masked; and what the announcement asks to pay, sign, hand in or bring. It also keeps the list of courses and, for each piece of coursework, its title, its due date and whether it was turned in. The full text of an announcement is never kept.",
      link: "Read the privacy policy",
    },
    deletion: {
      question: "How do I delete everything?",
      answer:
        "In Settings, “Delete my account” erases your account, the linked accounts and every deadline after 7 days, and revokes the Google access.",
    },
  },
  closing: {
    title: "Ready for the week ahead?",
  },
  chrome: {
    languageSwitch: "Français",
    theme: {
      label: "Theme",
      current: "Theme: {{mode}}",
      light: "Light",
      dark: "Dark",
      system: "Automatic",
    },
    footer: {
      tagline: "Your children's school deadlines, read from Google Classroom in read-only mode.",
      productTitle: "Product",
      openApp: "Open the app",
      schoolGuide: "Guide for schools (in French)",
      legalTitle: "Legal",
      contactTitle: "Contact",
      contactLead: "A question, an accessibility issue or a request about your data:",
      credits: "© {{year}} {{brand}}, published by {{publisher}}",
    },
    sampleDay: { tomorrow: "Tomorrow", dateWithTime: "{{date}}, {{time}}" },
    sampleCategories: {
      assessment: "Test",
      swimming: "Swimming",
      documentDue: "Form to hand in",
    },
    inDays: "In {{count}} days",
  },
  legal: {
    updated: "Last updated: December 7, 2026",
    frenchOnly: {
      notice: "Legal notice",
      dataRights: "Your data rights",
      subProcessors: "Sub-processors",
      accessibility: "Accessibility",
      cookies: "Cookies",
    },
    frenchOnlyNote: "The last five pages are in French.",
    privacyPolicy: {
      title: "Privacy policy",
      description:
        "KeepUpKids privacy policy: the Google user data it accesses in read-only mode, how it is used, stored, shared, protected, kept and deleted, and your rights.",
    },
    terms: {
      title: "Terms of service",
      description:
        "Terms of service of KeepUpKids, the free app that reads Google Classroom to remind parents before each school deadline.",
    },
  },
} satisfies EnSiteCatalog;
