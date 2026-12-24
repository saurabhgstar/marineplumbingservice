export type Doc = { id: string; sort: number; createdAt: string; updatedAt: string };
export type Seo = { title?: string; description?: string; image?: string; keyphrase?: string; canonical?: string; noindex?: boolean; metaTags?: MetaTag[] };
export type Faq = { q: string; a: string };
export type SceneKind = "heater" | "flush" | "manifold" | "gas" | "toilet" | "building" | "pinhole" | "corrosion" | "pressure";
export type Link = { label: string; url: string };

export type MetaTag = { name: string; content: string };
export type Topic = { label: string; icon: string };
export type MenuLink = { label: string; url: string; newTab?: boolean; auto?: string; children?: MenuLink[] };
export type Menu = { header: MenuLink[]; showCall?: boolean; footer: { title: string; auto?: string; links?: MenuLink[] }[]; bottom: MenuLink[] };
export type Code = { header?: string; body?: string; footer?: string };
export type Form = {
  title: string; text: string; topics: Topic[]; stepOne?: string; stepTwo?: string; moreLabel?: string; button?: string; showAddress: boolean; requireEmail: boolean; doneTitle?: string; doneText?: string;
  consent: string; showConsent: boolean; notifyEmail?: string; subject?: string; smtpHost?: string; smtpPort?: string; smtpUser?: string; smtpPass?: string; smtpFrom?: string;
  replyOn: boolean; replySubject?: string; replyText?: string;
};
export type Site = {
  favicon?: string; colorNavy?: string; colorRed?: string; colorBlue?: string;
  name: string; tagline: string; phone: string; email?: string; street: string; suite?: string; city: string; region: string; zip: string;
  hours?: string; hoursSchema?: string; founded: string; logo: string; logoLight: string; footerNote: string; jingle?: string;
  facebook?: string; instagram?: string; twitter?: string; reviewLinks: Link[]; bbbRating?: string;
  financingUrl?: string; googlePlaceId?: string; elfsightGoogle?: string; elfsightBbb?: string; realworkUrl?: string; notifyEmail?: string; consent?: string; enable3d: boolean; announcement?: string; announcementUrl?: string;
};
export type Home = {
  heroTitle: string; heroText: string; steps: { title: string; text: string }[];
  servicesTitle: string; servicesText: string;
  offerTitle: string; offerText: string; offerTerms: string; showOffer: boolean;
  dealTitle: string; dealPrice: string; dealWas: string; dealText: string; showDeal: boolean;
  crewTitle: string; crewText: string; crewImage: string;
  workTitle: string; workText: string;
  checkTitle: string; checkText: string;
  reviewsTitle?: string; reviewsText?: string; financeTitle: string; financeText: string;
  faqs: Faq[]; formTitle?: string; formText?: string; seo?: Seo;
};
export type SeoSettings = {
  titleSuffix: string; description: string; shareImage?: string; gaId?: string; gtmId?: string; googleVerification?: string; bingVerification?: string;
  allowIndexing: boolean; metaTags?: MetaTag[]; latitude?: string; longitude?: string;
};
export type Service = {
  title: string; slug: string; symptom: string; summary: string; scene: SceneKind; image?: string; imageAlt?: string;
  points: string[]; body: string; price?: string; priceWas?: string; priceNote?: string; faqs: Faq[]; published: boolean; seo?: Seo;
};
export type Post = { title: string; slug: string; category: string; excerpt: string; date: string; author: string; image?: string; imageAlt?: string; body: string; faqs?: Faq[]; published: boolean; seo?: Seo };
export type Project = { title: string; place?: string; service?: string; date?: string; text: string; images: string[]; published: boolean };
export type Photo = { image: string; alt: string; category: string; featured?: boolean; published: boolean };
export type TeamMember = { name: string; role: string; bio?: string; image?: string; published: boolean };
export type Review = { author: string; rating: number; text: string; source: string; date?: string; url?: string; published: boolean };
export type Resource = { title: string; url: string; group: string; note?: string; published: boolean };
export type Area = { name: string; slug: string; intro: string; body: string; places: string[]; faqs: Faq[]; published: boolean; seo?: Seo };
export type Page = { title: string; slug: string; parent?: string; menuLabel?: string; intro?: string; body?: string; image?: string; published: boolean; seo?: Seo };
export type Redirect = { from: string; to: string };
export type LeadStatus = "new" | "contacted" | "scheduled" | "done" | "spam";
export type Lead = {
  firstName: string; lastName: string; email: string; phone: string; street: string; city: string; zip: string; topic?: string; issue: string;
  consent: boolean; consentAt?: string; page?: string; status: LeadStatus; notes?: string;
};
