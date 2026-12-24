/* Describes every kind of content. The dashboard's lists and forms are built from this file:
   add a field here and it appears in the dashboard. */
export type Field = {
  name: string; label: string; help?: string; required?: boolean; wide?: boolean; max?: number;
  type: "text" | "textarea" | "markdown" | "image" | "images" | "select" | "boolean" | "number" | "date" | "slug" | "url" | "lines" | "list";
  options?: [string, string][]; fields?: Field[]; default?: unknown;
};
export type Collection = { name: string; label: string; one: string; title: string; about: string; fields: Field[]; seo?: boolean; path?: (d: any) => string; sortable?: boolean; image?: string; group: "Content" | "People and proof"; };

const published: Field = { name: "published", label: "Show on the website", type: "boolean", default: true };
const faqs: Field = { name: "faqs", label: "Questions and answers", type: "list", help: "Shown on the page and sent to Google as FAQ data.", fields: [{ name: "q", label: "Question", type: "text" }, { name: "a", label: "Answer", type: "textarea" }] };
const slug: Field = { name: "slug", label: "Web address", type: "slug", required: true, help: "The part after the site name. If you change it, the old address redirects to the new one." };
export const SCENE_OPTIONS: [string, string][] = [["heater", "Tankless heater, opening"], ["flush", "Heater being flushed"], ["manifold", "PEX manifold"], ["gas", "Gas line and burner"], ["toilet", "Toilet"], ["building", "Apartment building"], ["pinhole", "Leaking copper pipe"], ["corrosion", "Pipe cutaway with corrosion"], ["pressure", "Pressure valve and gauge"]];

export const collections: Collection[] = [
  { name: "services", label: "Services", one: "service", title: "title", about: "Each service has its own page and appears in the menu.", group: "Content", seo: true, sortable: true, image: "image", path: (d) => `/${d.slug}/`, fields: [
    { name: "title", label: "Name", type: "text", required: true }, slug,
    { name: "symptom", label: "How a customer would describe it", type: "text", required: true, help: "Used in the list on the home page, for example: The pipes bang." },
    { name: "summary", label: "Short summary", type: "textarea", required: true },
    { name: "scene", label: "3D model", type: "select", options: SCENE_OPTIONS, default: "heater" },
    { name: "image", label: "Photo", type: "image" }, { name: "imageAlt", label: "Photo description", type: "text", help: "Describe the photo for people who can’t see it, and for Google Images." },
    { name: "price", label: "Price", type: "text" }, { name: "priceWas", label: "Regular price", type: "text" }, { name: "priceNote", label: "Price note", type: "text", wide: true },
    { name: "points", label: "What the customer gets", type: "lines", help: "One per line." },
    { name: "body", label: "Page text", type: "markdown" }, faqs, published] },
  { name: "posts", label: "Articles", one: "article", title: "title", about: "Advice posts. An article with a future date stays hidden until that day.", group: "Content", seo: true, image: "image", path: (d) => `/${d.slug}/`, fields: [
    { name: "title", label: "Title", type: "text", required: true }, slug,
    { name: "excerpt", label: "Summary", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date", required: true }, { name: "author", label: "Author", type: "text", default: "Marine Plumbing Service" }, { name: "category", label: "Category", type: "text" },
    { name: "image", label: "Photo", type: "image" }, { name: "imageAlt", label: "Photo description", type: "text" },
    { name: "body", label: "Article", type: "markdown", required: true }, faqs, published] },
  { name: "projects", label: "Projects", one: "project", title: "title", about: "Finished jobs with photos. Until you add one, the page shows gallery photos.", group: "Content", sortable: true, fields: [
    { name: "title", label: "Title", type: "text", required: true }, { name: "place", label: "Town", type: "text" }, { name: "service", label: "Type of work", type: "text" }, { name: "date", label: "Date", type: "date" },
    { name: "images", label: "Photos", type: "images" }, { name: "text", label: "What you did", type: "markdown" }, published] },
  { name: "gallery", label: "Gallery", one: "photo", title: "alt", about: "Drag to change the order. Featured photos appear on the home page.", group: "Content", sortable: true, image: "image", fields: [
    { name: "image", label: "Photo", type: "image", required: true }, { name: "alt", label: "Description", type: "text", required: true, wide: true },
    { name: "category", label: "Category", type: "select", options: ["Tankless heaters", "Water heaters", "Piping", "Bathrooms", "The crew"].map((x) => [x, x]), default: "Tankless heaters" },
    { name: "featured", label: "Feature on the home page", type: "boolean" }, published] },
  { name: "resources", label: "Resources", one: "link", title: "title", about: "Links and PDFs on the resources page.", group: "Content", sortable: true, fields: [
    { name: "title", label: "Title", type: "text", required: true, wide: true }, { name: "url", label: "Link", type: "url", required: true, wide: true }, { name: "group", label: "Section", type: "text", required: true }, { name: "note", label: "Note", type: "text" }, published] },
  { name: "areas", label: "Service areas", one: "area", title: "name", about: "A page for each county you serve. These help with local searches.", group: "Content", seo: true, sortable: true, path: (d) => `/service-areas/${d.slug}/`, fields: [
    { name: "name", label: "Name", type: "text", required: true }, slug, { name: "intro", label: "Introduction", type: "textarea" }, { name: "places", label: "Towns", type: "lines", help: "One per line." }, { name: "body", label: "Page text", type: "markdown" }, faqs, published] },
  { name: "pages", label: "Pages", one: "page", title: "title", about: "Headings and text for the main pages, policies, and any new page you add.", group: "Content", seo: true, path: (d) => `/${d.slug}/`, fields: [
    { name: "title", label: "Heading", type: "text", required: true }, slug, { name: "intro", label: "Introduction", type: "textarea" }, { name: "image", label: "Photo", type: "image" }, { name: "body", label: "Page text", type: "markdown" }, published] },
  { name: "reviews", label: "Reviews", one: "review", title: "author", about: "Google reviews load by themselves from the widget in Business details. Add reviews from other sites here, with the customer’s name and the date. The website shows the newest first.", group: "People and proof", sortable: true, fields: [
    { name: "author", label: "Customer", type: "text", required: true }, { name: "rating", label: "Stars", type: "select", options: ["5", "4", "3", "2", "1"].map((x) => [x, x]), default: "5" },
    { name: "text", label: "Review", type: "textarea", required: true }, { name: "source", label: "Posted on", type: "text", help: "Google, BBB, Angi, Yelp…" }, { name: "url", label: "Link to the review", type: "url" }, { name: "date", label: "Date", type: "date", required: true }, published] },
  { name: "team", label: "Team", one: "person", title: "name", about: "People with a short bio appear first on the About page.", group: "People and proof", sortable: true, image: "image", fields: [
    { name: "name", label: "Name", type: "text", required: true }, { name: "role", label: "Role", type: "text" }, { name: "image", label: "Photo", type: "image" }, { name: "bio", label: "Bio", type: "textarea" }, published] },
];
/* Page addresses the site's own code depends on. Their content can change, their address can't. */
export const FIXED_PAGES = ["about-us", "services", "gallery", "reviews", "recent-projects", "resources", "contact", "blog", "privacy", "acceptable-use-policy"];

export type Single = { name: string; label: string; about: string; sections: { title: string; fields: Field[] }[]; seo?: boolean };
export const singles: Single[] = [
  { name: "home", label: "Home page", about: "Everything on the home page.", seo: true, sections: [
    { title: "Opening section", fields: [{ name: "heroTitle", label: "Headline", type: "text", required: true, wide: true }, { name: "heroText", label: "Text", type: "textarea" }, { name: "steps", label: "Steps shown while the heater opens", type: "list", help: "The 3D model has three stages, so keep three steps.", fields: [{ name: "title", label: "Heading", type: "text" }, { name: "text", label: "Text", type: "textarea" }] }] },
    { title: "Services", fields: [{ name: "servicesTitle", label: "Heading", type: "text", wide: true }, { name: "servicesText", label: "Text", type: "textarea" }] },
    { title: "Coupon", fields: [{ name: "showOffer", label: "Show the coupon", type: "boolean" }, { name: "offerTitle", label: "Heading", type: "text", wide: true }, { name: "offerText", label: "Text", type: "textarea" }, { name: "offerTerms", label: "Terms", type: "textarea" }] },
    { title: "Service special", fields: [{ name: "showDeal", label: "Show the special", type: "boolean" }, { name: "dealTitle", label: "Heading", type: "text", wide: true }, { name: "dealPrice", label: "Price", type: "text" }, { name: "dealWas", label: "Regular price", type: "text" }, { name: "dealText", label: "Text", type: "textarea" }] },
    { title: "Crew", fields: [{ name: "crewTitle", label: "Heading", type: "text", wide: true }, { name: "crewText", label: "Text", type: "textarea" }, { name: "crewImage", label: "Photo", type: "image" }] },
    { title: "Pressure and temperature check", fields: [{ name: "checkTitle", label: "Heading", type: "text", wide: true }, { name: "checkText", label: "Text", type: "textarea" }] },
    { title: "Recent work", fields: [{ name: "workTitle", label: "Heading", type: "text", wide: true }, { name: "workText", label: "Text", type: "textarea" }] },
    { title: "Reviews", fields: [{ name: "reviewsTitle", label: "Heading", type: "text", wide: true }, { name: "reviewsText", label: "Text", type: "textarea" }] },
    { title: "Financing", fields: [{ name: "financeTitle", label: "Heading", type: "text", wide: true }, { name: "financeText", label: "Text", type: "textarea" }] },
    { title: "Questions and request form", fields: [faqs, { name: "formTitle", label: "Form heading", type: "text", wide: true }, { name: "formText", label: "Form text", type: "textarea" }] },
  ] },
  { name: "site", label: "Business details", about: "Used in the header, footer, contact page and Google business data.", sections: [
    { title: "Contact", fields: [{ name: "name", label: "Business name", type: "text", required: true }, { name: "tagline", label: "Tagline", type: "text" }, { name: "phone", label: "Phone", type: "text", required: true }, { name: "email", label: "Public email", type: "text" }, { name: "street", label: "Street", type: "text" }, { name: "suite", label: "Suite", type: "text" }, { name: "city", label: "City", type: "text" }, { name: "region", label: "State", type: "text" }, { name: "zip", label: "Zip code", type: "text" }, { name: "founded", label: "Founded", type: "text" }, { name: "hours", label: "Opening hours", type: "text" }, { name: "hoursSchema", label: "Opening hours for Google", type: "text", help: "Written like: Mo-Fr 08:00-16:00" }] },
    { title: "Service requests", fields: [{ name: "notifyEmail", label: "Send new requests to", type: "text", help: "Needs the email settings on the server. Requests are always saved here too." }, { name: "consent", label: "Text message consent wording", type: "textarea" }] },
    { title: "Announcement bar", fields: [{ name: "announcement", label: "Message", type: "text", help: "Leave empty to hide the bar.", wide: true }, { name: "announcementUrl", label: "Link", type: "url", wide: true }] },
    { title: "Live reviews and jobs", fields: [{ name: "elfsightGoogle", label: "Google reviews widget ID (Elfsight)", type: "text", help: "The live widget from your Elfsight account. New reviews appear by themselves. Leave empty to show the reviews you add under Reviews." }, { name: "elfsightBbb", label: "BBB reviews widget ID (Elfsight)", type: "text" }, { name: "realworkUrl", label: "RealWork job map script address", type: "text", wide: true, help: "Shows your live job map on Recent projects. Copy the script address from your RealWork account. It starts with https:// and includes realworklabs.com" }] },
    { title: "Links", fields: [{ name: "reviewLinks", label: "Review sites", type: "list", fields: [{ name: "label", label: "Site", type: "text" }, { name: "url", label: "Link", type: "url" }] }, { name: "bbbRating", label: "BBB rating", type: "text" }, { name: "googlePlaceId", label: "Google place ID", type: "text", help: "Tells Google which business to load reviews for." }, { name: "financingUrl", label: "Financing application link", type: "url" }, { name: "facebook", label: "Facebook", type: "url" }, { name: "instagram", label: "Instagram", type: "url" }, { name: "twitter", label: "X (Twitter)", type: "url" }] },
    { title: "Look and feel", fields: [{ name: "enable3d", label: "Live 3D models", type: "boolean", help: "Turn off to show still pictures instead." }, { name: "logo", label: "Logo", type: "image" }, { name: "logoLight", label: "Logo for dark backgrounds", type: "image" }, { name: "jingle", label: "Jingle audio file", type: "url" }, { name: "footerNote", label: "Footer note", type: "textarea" }] },
  ] },
  { name: "seo", label: "SEO settings", about: "Search and tracking settings for the whole site.", sections: [
    { title: "Search engines", fields: [{ name: "allowIndexing", label: "Let search engines list this site", type: "boolean", help: "Turn off on a test copy." }, { name: "titleSuffix", label: "Added to page titles", type: "text" }, { name: "description", label: "Default description", type: "textarea", max: 160 }, { name: "shareImage", label: "Default share image", type: "image", help: "Shown when a page without a photo is shared. Leave empty to generate one." }] },
    { title: "Tracking and verification", fields: [{ name: "gaId", label: "Google Analytics ID", type: "text", help: "Starts with G-" }, { name: "gtmId", label: "Google Tag Manager ID", type: "text", help: "Starts with GTM-" }, { name: "googleVerification", label: "Google Search Console code", type: "text", help: "Only the code inside content=\"…\"" }, { name: "bingVerification", label: "Bing Webmaster code", type: "text" }] },
    { title: "Map position", fields: [{ name: "latitude", label: "Latitude", type: "text" }, { name: "longitude", label: "Longitude", type: "text" }] },
  ] },
];
export const collection = (n: string) => collections.find((c) => c.name === n);
export const single = (n: string) => singles.find((c) => c.name === n);
