import Link from "next/link";
import { site } from "@/site.config";
import { formatDate, getPosts, inline, withBase } from "@/lib/posts";
import Title from "@/components/Title";

export default function About() {
  const latest = getPosts().slice(0, 3);
  // "Say hello" opens the visitor's email app with a drafted message.
  const hello = `mailto:${site.email}?subject=${encodeURIComponent(site.hello.subject)}&body=${encodeURIComponent(site.hello.body)}`;
  return (
    <>
      <Title className="no-print">About</Title>
      {/* Only shown when printed: turns this page into the résumé PDF */}
      <div className="print-only">
        <h1>{site.name}</h1>
        <p className="meta">
          {site.role} · {site.location} · {site.email}{site.phone && ` · ${site.phone}`}
          {site.links.map((l) => <span key={l.href}> · {l.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>)}
        </p>
      </div>
      <p className="intro" dangerouslySetInnerHTML={{ __html: inline(site.intro) }} />
      <div className="cta no-print">
        <a className="stamp" href={withBase(site.resumePdf)} download>↓ Download résumé (PDF)</a>
        <a className="stamp" href={hello}>✉ Say hello</a>
      </div>
      {/* Contact links sit at the top so nobody has to scroll for them */}
      <p className="contact no-print">
        {site.links.map((l) => (
          <span key={l.href}><a href={l.href} rel="me noopener" target="_blank">{l.label}</a> · </span>
        ))}
        <a href={`mailto:${site.email}`}>Email</a>
        {site.phone && <> · <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>Phone</a></>}
      </p>

      <section className="sec">
        <h2 className="squiggle">Experience</h2>
        {site.experience.map((x) => (
          <div className="item" key={x.title + x.org}>
            <h3>{x.title}, {x.org}</h3>
            <div className="meta">{x.when}</div>
            <ul>{x.points.map((p) => <li key={p} dangerouslySetInnerHTML={{ __html: inline(p) }} />)}</ul>
          </div>
        ))}
      </section>

      <section className="sec">
        <h2 className="squiggle">Skills</h2>
        <dl className="skills">
          {site.skills.map((s) => (
            <div key={s.group} style={{ display: "contents" }}>
              <dt>{s.group}</dt>
              <dd>{s.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="sec">
        <h2 className="squiggle">Education</h2>
        {site.education.map((e) => (
          <div className="item" key={e.title}>
            <h3>{e.title}</h3>
            <div className="meta">{e.when}</div>
          </div>
        ))}
      </section>


      {latest.length > 0 && (
        <section className="sec no-print">
          <h2 className="squiggle">Latest posts</h2>
          {latest.map((n) => (
            <div className="item" key={n.slug}>
              <div className="meta">{formatDate(n.date)}</div>
              <h3><Link href={`/blog/${n.slug}/`}>{n.title}</Link></h3>
              {n.summary && <p style={{ margin: 0 }}>{n.summary}</p>}
            </div>
          ))}
          <Link className="small" href="/blog/">All posts →</Link>
        </section>
      )}
    </>
  );
}
