import Link from "next/link";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import gfm from "remark-gfm";

export default function Md({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[gfm]} urlTransform={(u) => (u.startsWith("tel:") ? u : defaultUrlTransform(u))}
        components={{
          h1: "h2",
          a: ({ href = "", children }) => href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener" } : {})}>{children}</a>,
          table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
          img: ({ src, alt }) => /* eslint-disable-next-line @next/next/no-img-element */ <img src={typeof src === "string" ? src : ""} alt={alt ?? ""} loading="lazy" />,
        }}>{children}</ReactMarkdown>
    </div>
  );
}
