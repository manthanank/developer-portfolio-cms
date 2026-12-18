import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Calendar, Clock, Tag, CheckCircle2 } from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: [post.author.name],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const allPosts = getAllPosts();
  const postIdx = allPosts.findIndex((p) => p.slug === slug);
  const post = postIdx >= 0 ? allPosts[postIdx] : getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const nextPost =
    allPosts.length > 1 && postIdx >= 0
      ? allPosts[(postIdx + 1) % allPosts.length]
      : null;

  type ContentBlock =
    | { kind: "h2"; text: string }
    | { kind: "h3"; text: string }
    | { kind: "code"; language: string; code: string }
    | { kind: "list"; ordered: boolean; items: string[] }
    | { kind: "p"; text: string };

  const parseMarkdownBlocks = (raw: string): ContentBlock[] => {
    const lines = raw.replace(/\r\n/g, "\n").split("\n");
    const blocks: ContentBlock[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      if (trimmed.startsWith("```")) {
        const language = trimmed.slice(3).trim() || "text";
        const codeLines: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1; // skip closing fence
        blocks.push({ kind: "code", language, code: codeLines.join("\n") });
        continue;
      }

      if (trimmed.startsWith("## ")) {
        blocks.push({ kind: "h2", text: trimmed.slice(3).trim() });
        i += 1;
        continue;
      }

      if (trimmed.startsWith("### ")) {
        blocks.push({ kind: "h3", text: trimmed.slice(4).trim() });
        i += 1;
        continue;
      }

      if (/^(\d+\.\s+|[-*]\s+)/.test(trimmed)) {
        const ordered = /^\d+\.\s+/.test(trimmed);
        const items: string[] = [];
        while (i < lines.length && /^(\d+\.\s+|[-*]\s+)/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^(\d+\.\s+|[-*]\s+)/, ""));
          i += 1;
        }
        blocks.push({ kind: "list", ordered, items });
        continue;
      }

      const paraLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith("## ") &&
        !lines[i].trim().startsWith("### ") &&
        !/^(\d+\.\s+|[-*]\s+)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push({ kind: "p", text: paraLines.join(" ") });
    }

    return blocks;
  };

  const renderInline = (text: string): React.ReactNode[] => {
    const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
    return tokens.map((tok, idx) => {
      if (tok.startsWith("`") && tok.endsWith("`") && tok.length >= 2) {
        return (
          <code
            key={idx}
            className="rounded bg-slate-900 border border-slate-800 px-1.5 py-0.5 font-mono text-[13px] text-indigo-300"
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      if (tok.startsWith("**") && tok.endsWith("**") && tok.length >= 4) {
        return (
          <strong key={idx} className="font-semibold text-white">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      const linkMatch = tok.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        return href.startsWith("/") ? (
          <Link key={idx} href={href} className="text-indigo-400 hover:text-indigo-300 underline">
            {label}
          </Link>
        ) : (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-400 hover:text-indigo-300 underline"
          >
            {label}
          </a>
        );
      }
      return tok;
    });
  };

  const blocks = parseMarkdownBlocks(post.content);

  return (
    <article className="py-16 md:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Articles</span>
        </Link>

        {/* Post Header */}
        <header className="pb-8 border-b border-slate-800">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 mb-4">
            <span className="flex items-center gap-1.5 text-indigo-400">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
            {post.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
            {post.excerpt}
          </p>

          {/* Author & Tags */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-800/80">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- External MDX author avatar URL may point to arbitrary host */}
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="h-10 w-10 rounded-full border border-slate-700"
              />
              <div>
                <div className="text-sm font-semibold text-white">{post.author.name}</div>
                <div className="text-xs text-slate-400 font-mono">Full-Stack Engineer</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300"
                >
                  <Tag className="h-3 w-3 text-indigo-400" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* Post Content */}
        <div className="pt-8 text-slate-300 text-base leading-relaxed space-y-6">
          {blocks.map((block, idx) => {
            if (block.kind === "h2") {
              return (
                <h2 key={idx} className="text-2xl font-bold text-white mt-10 mb-4 pb-2 border-b border-slate-800">
                  {renderInline(block.text)}
                </h2>
              );
            }
            if (block.kind === "h3") {
              return (
                <h3 key={idx} className="text-xl font-bold text-indigo-300 mt-6 mb-2">
                  {renderInline(block.text)}
                </h3>
              );
            }
            if (block.kind === "code") {
              return (
                <div key={idx} className="my-6 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs overflow-x-auto text-slate-200">
                  <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-800/80 text-[11px] text-slate-500 font-mono">
                    <span>{block.language}</span>
                    <span className="text-emerald-400">code snippet</span>
                  </div>
                  <pre className="!bg-transparent !p-0 !border-0">
                    <code>{block.code}</code>
                  </pre>
                </div>
              );
            }
            if (block.kind === "list") {
              return block.ordered ? (
                <ol key={idx} className="space-y-2.5 my-4 pl-1">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-slate-300">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 border border-indigo-500/30 font-mono text-[11px] font-bold text-indigo-300 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{renderInline(item)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <ul key={idx} className="space-y-2 my-4 pl-4">
                  {block.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-1" />
                      <span>{renderInline(item)}</span>
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="text-slate-300 leading-relaxed">
                {renderInline(block.text)}
              </p>
            );
          })}
        </div>

        {/* Post Footer */}
        <footer className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div>Published in Manthan Ank Architecture Notes</div>
          <Link
            href={nextPost ? `/blog/${nextPost.slug}` : "/blog"}
            className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <span>{nextPost ? `Next: ${nextPost.title}` : "Back to All Articles"}</span>
            <ArrowLeft className="h-3.5 w-3.5 rotate-180 shrink-0" />
          </Link>
        </footer>
      </div>
    </article>
  );
}

