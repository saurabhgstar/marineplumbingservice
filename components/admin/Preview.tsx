"use client";
import ReactMarkdown from "react-markdown";
import gfm from "remark-gfm";
export default function Preview({ text }: { text: string }) { return <div className="md-view"><ReactMarkdown remarkPlugins={[gfm]}>{text}</ReactMarkdown></div>; }
