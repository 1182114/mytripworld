import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/EnquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { PackageCard } from "@/components/PackageCard";
import { PageHero } from "@/components/PageHero";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { getContent, whatsappLink } from "@/lib/content";
import { absoluteImg, imgUrl } from "@/lib/img";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { posts } = await getContent();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { posts, settings } = await getContent();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return pageMeta({ title: post.seoTitle, description: post.seoDescription, path: `/blog/${post.slug}/`, image: imgUrl(post.cover), siteName: settings.name });
}

/** Article text may link to other pages on the site as [label](/path/). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]*\))/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = /^\[([^\]]+)\]\((\/[^)\s]*)\)$/.exec(part);
        return m ? (
          <Link key={i} href={m[2]} className="font-bold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-deep">
            {m[1]}
          </Link>
        ) : (
          part
        );
      })}
    </>
  );
}

export default async function BlogPost({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const { posts, packages, settings, contact } = await getContent();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const related = post.packages.map((s) => packages.find((p) => p.slug === s)).filter((p) => p !== undefined);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.seoDescription,
          image: absoluteImg(post.cover),
          datePublished: post.date,
          url: `${siteUrl}/blog/${post.slug}/`,
          mainEntityOfPage: `${siteUrl}/blog/${post.slug}/`,
          inLanguage: "en-IN",
          author: { "@id": `${siteUrl}/#organization` },
          publisher: { "@id": `${siteUrl}/#organization` },
        }}
      />
      <PageHero
        eyebrow="Travel guide"
        title={post.title}
        intro={post.excerpt}
        image={post.cover}
        crumbs={[
          { name: "Travel Guides", href: "/blog/" },
          { name: post.title, href: `/blog/${post.slug}/` },
        ]}
      />
      <section className="py-14 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1.2fr_0.9fr] lg:gap-14">
          <article>
            <p className="text-xs font-semibold text-muted">Published {post.dateLabel}</p>
            {post.sections.map((s) => (
              <section key={s.heading} className="mt-8">
                <h2 className="font-display text-[1.9rem] leading-tight text-ink">{s.heading}</h2>
                {s.blocks.map((b, i) =>
                  b.bullets ? (
                    <ul key={i} className="mt-3 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-ink-soft marker:text-gold-deep">
                      {b.bullets.map((x) => (
                        <li key={x}>
                          <Inline text={x} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i} className="mt-3 text-base leading-relaxed text-ink-soft">
                      <Inline text={b.text ?? ""} />
                    </p>
                  ),
                )}
              </section>
            ))}
            {related.length > 0 && (
              <div className="mt-12 rounded-3xl bg-ink-soft p-7 text-white md:p-8" style={{ background: "var(--color-ink-soft)" }}>
                <h2 className="font-display text-[1.9rem] leading-tight">Planning this trip?</h2>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-white/75">
                  Ask {settings.name} for the latest price, travel dates and a quote for your group. Our team replies on WhatsApp and phone.
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a href={whatsappLink(contact, `Hello ${contact.name}, I read "${post.title}" and would like a quote for ${related[0].title}.`)} target="_blank" rel="noopener" className="btn btn-gold">
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp Us
                  </a>
                  <a href={contact.phoneHref} className="btn btn-ghost">
                    <PhoneIcon className="h-4 w-4" />
                    Call {contact.phone}
                  </a>
                  <Link href={`/tour-packages/${related[0].slug}/#enquire`} className="btn btn-ghost">
                    Send Enquiry
                  </Link>
                </div>
              </div>
            )}
            {related.length > 0 && (
              <>
                <h2 className="mt-12 font-display text-[2rem] leading-tight text-ink">Related packages</h2>
                <span className="gold-rule mt-3" />
                <div className="mt-7 grid gap-7 sm:grid-cols-2">
                  {related.map((p) => (
                    <PackageCard key={p.slug} pkg={p} chip={settings.uspChip} />
                  ))}
                </div>
              </>
            )}
          </article>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <EnquiryForm defaultTrip="Custom / other destination" defaultMessage={`Read: ${post.title}`} />
          </aside>
        </div>
      </section>
    </>
  );
}
