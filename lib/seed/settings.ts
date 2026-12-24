import { home, site } from "./basics";
import { topics } from "../topics";

export const form = {
  title: home.formTitle, text: home.formText, topics,
  stepOne: "What do you need help with?", stepTwo: "How can we reach you?",
  moreLabel: "Tell us more", button: "Send request", showAddress: true, requireEmail: false,
  doneTitle: "Request sent", doneText: "We’ll call you back as soon as we can.",
  consent: site.consent, showConsent: true,
  notifyEmail: "", subject: "Service request",
  smtpHost: "", smtpPort: "465", smtpUser: "", smtpPass: "", smtpFrom: "",
  replyOn: false, replySubject: "We got your request", replyText: "Thanks for contacting Marine Plumbing. We’ve received your request and will call you back as soon as we can.\n\nIf it can’t wait, call (770) 426-8060.",
};

export const menu = {
  header: [
    { label: "Services", url: "/services/", auto: "services", children: [] },
    { label: "About", url: "/about-us/" }, { label: "Gallery", url: "/gallery/" }, { label: "Projects", url: "/recent-projects/" }, { label: "Reviews", url: "/reviews/" },
    { label: "Resources", url: "/resources/" }, { label: "Advice", url: "/blog/" }, { label: "Contact", url: "/contact/" },
  ],
  showCall: true,
  footer: [
    { title: "Services", auto: "services", links: [] },
    { title: "Company", auto: "", links: [["About us", "/about-us/"], ["Gallery", "/gallery/"], ["Recent projects", "/recent-projects/"], ["Reviews", "/reviews/"], ["Resources", "/resources/"], ["Advice", "/blog/"], ["Contact", "/contact/"]].map(([label, url]) => ({ label, url })) },
    { title: "Where we work", auto: "areas", links: [] },
  ],
  bottom: [{ label: "Privacy", url: "/privacy/" }, { label: "Acceptable use", url: "/acceptable-use-policy/" }],
};

export const code = { header: "", body: "", footer: "" };
export const brand = { favicon: "/images/favicon.png", colorNavy: "#0f2a4a", colorRed: "#c8211b", colorBlue: "#1f6fc4" };
export const areasPage = {
  slug: "service-areas", title: "Where we work", intro: "Our office is in Marietta. We work across three counties north of Atlanta.", published: true,
  seo: { title: "Plumbing Service Areas: Cobb, Cherokee, N. Fulton", description: "Marine Plumbing Service covers Cobb, Cherokee and North Fulton counties in Georgia. See the towns we serve and what we do in each.", keyphrase: "service areas" },
};

/* Small headings used on several pages. */
export const labels = { crew: "Meet the crew", jingle: "Listen to our jingle", points: "What you get", others: "Other services", next: "Read next", here: "What we do here", faqs: "Common questions", bbb: "Reviews on BBB" };
