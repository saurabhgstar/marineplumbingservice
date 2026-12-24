import { TOPIC_ICONS } from "./topics";
import { pagePath } from "./util";

/* Describes every kind of content. The dashboard's lists and forms are built from this file:
   add a field here and it appears in the dashboard. */
export type Field = {
  name: string; label: string; help?: string; required?: boolean; wide?: boolean; max?: number;
  type: "text" | "textarea" | "markdown" | "image" | "images" | "select" | "boolean" | "number" | "date" | "slug" | "url" | "lines" | "list" | "link" | "color" | "code" | "password";
  options?: [string, string][]; suggest?: string[]; titleField?: string; fields?: Field[]; default?: unknown;
};
export type Collection = { name: string; label: string; one: string; title: string; about: string; fields: Field[]; seo?: boolean; path?: (d: any) => string; sortable?: boolean; image?: string; group: "Pages" | "Blog" | "People and proof"; };

const published: Field = { name: "published", label: "Show on the website", type: "boolean", default: true };
const faqs: Field = { name: "faqs", label: "Questions and answers", type: "list", help: "Shown on the page and sent to Google as FAQ data.", fields: [{ name: "q", label: "Question", type: "text" }, { name: "a", label: "Answer", type: "textarea" }] };
const slug: Field = { name: "slug", label: "Web address", type: "slug", required: true, help: "The part after the site name. If you change it, the old address redirects to the new one." };
export const SCENE_OPTIONS: [string, string][] = [["heater", "Tankless heater, opening"], ["flush", "Heater being flushed"], ["manifold", "PEX manifold"], ["gas", "Gas line and burner"], ["toilet", "Toilet"], ["building", "Apartment building"], ["pinhole", "Leaking copper pipe"], ["corrosion", "Pipe cutaway with corrosion"], ["pressure", "Pressure valve and gauge"]];

export const collections: Collection[] = [
  { name: "services", label: "Services", one: "service", title: "title", about: "Each service has its own page and appears in the menu.", group: "Pages", seo: true, sortable: true, image: "image", path: (d) => `/${d.slug}/`, fields: [
    { name: "title", label: "Name", type: "text", required: true }, slug,
    { name: "symptom", label: "How a customer would describe it", type: "text", required: true, help: "Used in the list on the home page, for example: The pipes bang." },
    { name: "summary", label: "Short summary", type: "textarea", required: true },
    { name: "scene", label: "3D model", type: "select", options: SCENE_OPTIONS, default: "heater" },
    { name: "image", label: "Photo", type: "image" }, { name: "imageAlt", label: "Photo description", type: "text", help: "Describe the photo for people who can’t see it, and for Google Images." },
    { name: "price", label: "Price", type: "text" }, { name: "priceWas", label: "Regular price", type: "text" }, { name: "priceNote", label: "Price note", type: "text", wide: true },
    { name: "points", label: "What the customer gets", type: "lines", help: "One per line." },
    { name: "body", label: "Page text", type: "markdown" }, faqs, published] },
  { name: "posts", label: "Articles", one: "article", title: "title", about: "Advice posts. An article with a future date stays hidden until that day.", group: "Blog", seo: true, image: "image", path: (d) => `/${d.slug}/`, fields: [
    { name: "title", label: "Title", type: "text", required: true }, slug,
    { name: "excerpt", label: "Summary", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date", required: true }, { name: "author", label: "Author", type: "text", default: "Marine Plumbing Service" }, { name: "category", label: "Topic", type: "text", help: "Visitors can filter the blog by topic. Pick one or type a new one." },
    { name: "image", label: "Photo", type: "image" }, { name: "imageAlt", label: "Photo description", type: "text" },
    { name: "body", label: "Article", type: "markdown", required: true }, faqs, published] },
  { name: "projects", label: "Projects", one: "project", title: "title", about: "Finished jobs with photos. Until you add one, the page shows gallery photos.", group: "Pages", sortable: true, fields: [
    { name: "title", label: "Title", type: "text", required: true }, { name: "place", label: "Town", type: "text" }, { name: "service", label: "Type of work", type: "text" }, { name: "date", label: "Date", type: "date" },
    { name: "images", label: "Photos", type: "images" }, { name: "text", label: "What you did", type: "markdown" }, published] },
  { name: "gallery", label: "Gallery", one: "photo", title: "alt", about: "Drag to change the order. Featured photos appear on the home page.", group: "Pages", sortable: true, image: "image", fields: [
    { name: "image", label: "Photo", type: "image", required: true }, { name: "alt", label: "Description", type: "text", required: true, wide: true },
    { name: "category", label: "Category", type: "select", options: ["Tankless heaters", "Water heaters", "Piping", "Bathrooms", "The crew"].map((x) => [x, x]), default: "Tankless heaters" },
    { name: "featured", label: "Feature on the home page", type: "boolean" }, published] },
  { name: "resources", label: "Resources", one: "link", title: "title", about: "Links and PDFs on the resources page.", group: "Pages", sortable: true, fields: [
    { name: "title", label: "Title", type: "text", required: true, wide: true }, { name: "url", label: "Link", type: "url", required: true, wide: true }, { name: "group", label: "Section", type: "text", required: true }, { name: "note", label: "Note", type: "text" }, published] },
  { name: "areas", label: "Service areas", one: "area", title: "name", about: "A page for each county you serve. These help with local searches.", group: "Pages", seo: true, sortable: true, path: (d) => `/service-areas/${d.slug}/`, fields: [
    { name: "name", label: "Name", type: "text", required: true }, slug, { name: "intro", label: "Introduction", type: "textarea" }, { name: "places", label: "Towns", type: "lines", help: "One per line." }, { name: "body", label: "Page text", type: "markdown" }, faqs, published] },
  { name: "pages", label: "Pages", one: "page", title: "title", about: "Headings and text for the main pages, policies, and any new page you add.", group: "Pages", seo: true, path: (d) => pagePath(d), fields: [
    { name: "title", label: "Heading", type: "text", required: true }, slug, { name: "parent", label: "Sits under", type: "select", options: [["", "Nothing, it’s a main page"]], help: "A subpage’s address starts with its main page’s address." }, { name: "menuLabel", label: "Short name", type: "text", help: "Used in menus and breadcrumbs. Leave empty to use the heading." }, { name: "intro", label: "Introduction", type: "textarea" }, { name: "image", label: "Photo", type: "image" }, { name: "body", label: "Page text", type: "markdown" }, published] },
  { name: "reviews", label: "Reviews", one: "review", title: "author", about: "Google reviews load by themselves from the widget in Business details. Add reviews from other sites here, with the customer’s name and the date. The website shows the newest first.", group: "People and proof", sortable: true, fields: [
    { name: "author", label: "Customer", type: "text", required: true }, { name: "rating", label: "Stars", type: "select", options: ["5", "4", "3", "2", "1"].map((x) => [x, x]), default: "5" },
    { name: "text", label: "Review", type: "textarea", required: true }, { name: "source", label: "Posted on", type: "text", help: "Google, BBB, Angi, Yelp…" }, { name: "url", label: "Link to the review", type: "url" }, { name: "date", label: "Date", type: "date", required: true }, published] },
  { name: "team", label: "Team", one: "person", title: "name", about: "People with a short bio appear first on the About page.", group: "People and proof", sortable: true, image: "image", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "role", label: "Role", type: "text" }, { name: "image", label: "Photo", type: "image" }, { name: "bio", label: "Bio", type: "textarea" }, published] },
];
/* Page addresses the site's own code depends on. Their content can change, their address can't. */
export const FIXED_PAGES = ["about-us", "services", "gallery", "reviews", "recent-projects", "resources", "contact", "blog", "service-areas", "privacy", "acceptable-use-policy"];

export type Single = { name: string; label: string; about: string; sections: { title: string; about?: string; fields: Field[] }[]; seo?: boolean; doc?: string; editors?: boolean; view?: string };
/* `doc` lets two screens edit different parts of the same settings. */
const AUTO: [string, string][] = [["", "Only the links I add"], ["services", "All services"], ["areas", "All service areas"], ["posts", "Latest 5 articles"]];
const metaTags: Field = { name: "metaTags", label: "Extra meta tags", type: "list", titleField: "name", help: "For services that ask you to add a meta tag, such as Pinterest or Facebook. Added to every page.", fields: [{ name: "name", label: "Name or property", type: "text", help: "For example: facebook-domain-verification" }, { name: "content", label: "Content", type: "text" }] };
const link = (extra: Field[] = []): Field[] => [{ name: "label", label: "Text", type: "text" }, { name: "url", label: "Goes to", type: "link" }, ...extra, { name: "newTab", label: "Open in a new tab", type: "boolean" }];
export const singles: Single[] = [
  { name: "home", label: "Home page", about: "Everything on the home page.", seo: true, editors: true, view: "/", sections: [
    { title: "Opening section", fields: [{ name: "heroTitle", label: "Headline", type: "text", required: true, wide: true }, { name: "heroText", label: "Text", type: "textarea" }, { name: "steps", label: "Steps shown while the heater opens", type: "list", help: "The 3D model has three stages, so keep three steps.", fields: [{ name: "title", label: "Heading", type: "text" }, { name: "text", label: "Text", type: "textarea" }] }] },
    { title: "Services", fields: [{ name: "servicesTitle", label: "Heading", type: "text", wide: true }, { name: "servicesText", label: "Text", type: "textarea" }] },
    { title: "Coupon", fields: [{ name: "showOffer", label: "Show the coupon", type: "boolean" }, { name: "offerTitle", label: "Heading", type: "text", wide: true }, { name: "offerText", label: "Text", type: "textarea" }, { name: "offerTerms", label: "Terms", type: "textarea" }] },
    { title: "Service special", fields: [{ name: "showDeal", label: "Show the special", type: "boolean" }, { name: "dealTitle", label: "Heading", type: "text", wide: true }, { name: "dealPrice", label: "Price", type: "text" }, { name: "dealWas", label: "Regular price", type: "text" }, { name: "dealText", label: "Text", type: "textarea" }] },
    { title: "Crew", fields: [{ name: "crewTitle", label: "Heading", type: "text", wide: true }, { name: "crewText", label: "Text", type: "textarea" }, { name: "crewImage", label: "Photo", type: "image" }] },
    { title: "Pressure and temperature check", fields: [{ name: "checkTitle", label: "Heading", type: "text", wide: true }, { name: "checkText", label: "Text", type: "textarea" }] },
    { title: "Recent work", fields: [{ name: "workTitle", label: "Heading", type: "text", wide: true }, { name: "workText", label: "Text", type: "textarea" }] },
    { title: "Reviews", fields: [{ name: "reviewsTitle", label: "Heading", type: "text", wide: true }, { name: "reviewsText", label: "Text", type: "textarea" }] },
    { title: "Financing", fields: [{ name: "financeTitle", label: "Heading", type: "text", wide: true }, { name: "financeText", label: "Text", type: "textarea" }] },
    { title: "Questions", fields: [faqs] },
  ] },
  { name: "site", label: "Business details", about: "Used in the header, footer, contact page and Google business data.", sections: [
    { title: "Contact", fields: [{ name: "name", label: "Business name", type: "text", required: true }, { name: "tagline", label: "Tagline", type: "text" }, { name: "phone", label: "Phone", type: "text", required: true }, { name: "email", label: "Public email", type: "text" }, { name: "street", label: "Street", type: "text" }, { name: "suite", label: "Suite", type: "text" }, { name: "city", label: "City", type: "text" }, { name: "region", label: "State", type: "text" }, { name: "zip", label: "Zip code", type: "text" }, { name: "founded", label: "Founded", type: "text" }, { name: "hours", label: "Opening hours", type: "text" }, { name: "hoursSchema", label: "Opening hours for Google", type: "text", help: "Written like: Mo-Fr 08:00-16:00" }] },
    { title: "Announcement bar", fields: [{ name: "announcement", label: "Message", type: "text", help: "Leave empty to hide the bar.", wide: true }, { name: "announcementUrl", label: "Link", type: "url", wide: true }] },
    { title: "Live reviews and jobs", fields: [{ name: "elfsightGoogle", label: "Google reviews widget ID (Elfsight)", type: "text", help: "The live widget from your Elfsight account. New reviews appear by themselves. Leave empty to show the reviews you add under Reviews." }, { name: "elfsightBbb", label: "BBB reviews widget ID (Elfsight)", type: "text" }, { name: "realworkUrl", label: "RealWork job map script address", type: "text", wide: true, help: "Shows your live job map on Recent projects. Copy the script address from your RealWork account. It starts with https:// and includes realworklabs.com" }] },
    { title: "Links", fields: [{ name: "reviewLinks", label: "Review sites", type: "list", fields: [{ name: "label", label: "Site", type: "text" }, { name: "url", label: "Link", type: "url" }] }, { name: "bbbRating", label: "BBB rating", type: "text" }, { name: "googlePlaceId", label: "Google place ID", type: "text", help: "Tells Google which business to load reviews for." }, { name: "financingUrl", label: "Financing application link", type: "url" }, { name: "facebook", label: "Facebook", type: "url" }, { name: "instagram", label: "Instagram", type: "url" }, { name: "twitter", label: "X (Twitter)", type: "url" }] },
    { title: "Other", fields: [{ name: "footerNote", label: "Footer note", type: "textarea" }, { name: "jingle", label: "Jingle audio file", type: "url" }] },
  ] },
  { name: "branding", doc: "site", label: "Logo and colors", about: "Your logo, the browser tab icon and the brand colors.", view: "/", sections: [
    { title: "Logo", fields: [{ name: "logo", label: "Logo", type: "image", help: "Used in the header, on white." }, { name: "logoLight", label: "Logo for dark backgrounds", type: "image", help: "Used in the footer." }] },
    { title: "Favicon", fields: [{ name: "favicon", label: "Browser tab icon", type: "image", help: "Upload a square picture, at least 192 by 192 pixels. Every size is made for you. Browsers can take a day to show a new one." }] },
    { title: "Colors", fields: [{ name: "colorNavy", label: "Main dark color", type: "color" }, { name: "colorRed", label: "Buttons and highlights", type: "color", help: "Button text is white, so choose a dark enough shade." }, { name: "colorBlue", label: "Links and details", type: "color" }] },
    { title: "3D models", fields: [{ name: "enable3d", label: "Live 3D models", type: "boolean", help: "Turn off to show still pictures instead." }] },
  ] },
  { name: "menu", label: "Menus", about: "Change the links in the header and footer, their order, and what sits under them.", editors: true, view: "/", sections: [
    { title: "Header menu", about: "Seven or eight links fit comfortably on a laptop screen.", fields: [{ name: "header", label: "Links", type: "list", titleField: "label", fields: link([{ name: "auto", label: "Dropdown", type: "select", options: AUTO }, { name: "children", label: "Dropdown links", type: "list", titleField: "label", fields: link() }]) }, { name: "showCall", label: "Show the call button", type: "boolean", default: true }] },
    { title: "Footer columns", fields: [{ name: "footer", label: "Columns", type: "list", titleField: "title", fields: [{ name: "title", label: "Column heading", type: "text" }, { name: "auto", label: "Fill with", type: "select", options: AUTO }, { name: "links", label: "Links", type: "list", titleField: "label", fields: link() }] }] },
    { title: "Bottom line", fields: [{ name: "bottom", label: "Links", type: "list", titleField: "label", fields: link() }] },
  ] },
  { name: "labels", label: "Small headings", about: "Headings that repeat across pages. An empty box goes back to the original wording.", editors: true, view: "/about-us/", sections: [{ title: "", fields: [{ name: "crew", label: "About page, above the team", type: "text" }, { name: "jingle", label: "About page, above the jingle", type: "text" }, { name: "points", label: "Service pages, above the checklist", type: "text" }, { name: "others", label: "Service pages, above the list of services", type: "text" }, { name: "here", label: "Service area pages, above the list of services", type: "text" }, { name: "next", label: "Articles, above the suggestions", type: "text" }, { name: "faqs", label: "Above questions and answers", type: "text" }, { name: "bbb", label: "Reviews page, above the BBB reviews", type: "text" }] }] },
  { name: "code", label: "Custom code", about: "Paste code from other services, such as chat widgets, pixels or analytics. It runs on every page of the website, never in this dashboard.", view: "/", sections: [
    { title: "", about: "Only paste code from services you trust. It can read what visitors type, including the contact form. If something breaks, clear the box here and save.", fields: [
      { name: "header", label: "Header", type: "code", wide: true, help: "Goes inside <head>. Most verification tags and analytics belong here." },
      { name: "body", label: "Start of the body", type: "code", wide: true, help: "Goes right after <body>. Google Tag Manager’s noscript part belongs here." },
      { name: "footer", label: "Footer", type: "code", wide: true, help: "Goes at the end of the page. Chat widgets usually belong here." }] },
  ] },
  { name: "form", label: "Contact form", about: "What the request form asks, and where the answers are sent. Every request is also saved under Service requests.", view: "/contact/", sections: [
    { title: "Email delivery", about: "Hostinger mail: smtp.hostinger.com, port 465. Gmail: smtp.gmail.com, port 465, with an app password from your Google account.", fields: [
      { name: "notifyEmail", label: "Send new requests to", type: "text", wide: true, help: "Separate several addresses with commas." }, { name: "subject", label: "Email subject starts with", type: "text", wide: true },
      { name: "smtpHost", label: "Mail server", type: "text" }, { name: "smtpPort", label: "Port", type: "select", options: [["465", "465 (SSL)"], ["587", "587 (STARTTLS)"]] },
      { name: "smtpUser", label: "Username", type: "text", help: "Usually the full email address." }, { name: "smtpPass", label: "Password", type: "password" }, { name: "smtpFrom", label: "Sent from", type: "text", help: "Leave empty to use the username.", wide: true }] },
    { title: "Automatic reply", fields: [{ name: "replyOn", label: "Email the customer a confirmation", type: "boolean", help: "Only sent if they gave an email address." }, { name: "replySubject", label: "Subject", type: "text", wide: true }, { name: "replyText", label: "Message", type: "textarea" }] },
    { title: "Wording", fields: [{ name: "title", label: "Heading", type: "text", wide: true }, { name: "text", label: "Text", type: "textarea" }, { name: "stepOne", label: "First question", type: "text" }, { name: "stepTwo", label: "Second question", type: "text" }, { name: "moreLabel", label: "Label of the message box", type: "text" }, { name: "button", label: "Button", type: "text" }, { name: "doneTitle", label: "Heading after sending", type: "text" }, { name: "doneText", label: "Text after sending", type: "text" }] },
    { title: "Questions", fields: [{ name: "topics", label: "Problems to choose from", type: "list", titleField: "label", fields: [{ name: "label", label: "Text", type: "text" }, { name: "icon", label: "Icon", type: "select", options: TOPIC_ICONS }] }, { name: "showAddress", label: "Ask for the address", type: "boolean", default: true }, { name: "requireEmail", label: "Email is required", type: "boolean" }, { name: "showConsent", label: "Ask for consent to texts and calls", type: "boolean", default: true }, { name: "consent", label: "Consent wording", type: "textarea", help: "Check changes with whoever handles your text messaging. The wording may be a legal requirement." }] },
  ] },
  { name: "seo", label: "SEO settings", about: "Search and tracking settings for the whole site.", sections: [
    { title: "Search engines", fields: [{ name: "allowIndexing", label: "Let search engines list this site", type: "boolean", help: "Turn off on a test copy." }, { name: "titleSuffix", label: "Added to page titles", type: "text" }, { name: "description", label: "Default description", type: "textarea", max: 160 }, { name: "shareImage", label: "Default share image", type: "image", help: "Shown when a page without a photo is shared. Leave empty to generate one." }] },
    { title: "Tracking and verification", fields: [{ name: "gaId", label: "Google Analytics ID", type: "text", help: "Starts with G-" }, { name: "gtmId", label: "Google Tag Manager ID", type: "text", help: "Starts with GTM-" }, { name: "googleVerification", label: "Google Search Console code", type: "text", help: "Only the code inside content=\"…\"" }, { name: "bingVerification", label: "Bing Webmaster code", type: "text" }] },
    { title: "Meta tags", fields: [metaTags] },
    { title: "Map position", fields: [{ name: "latitude", label: "Latitude", type: "text" }, { name: "longitude", label: "Longitude", type: "text" }] },
  ] },
];
export const collection = (n: string) => collections.find((c) => c.name === n);
export const single = (n: string) => singles.find((c) => c.name === n);
