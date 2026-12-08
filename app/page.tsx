import Link from "next/link";
import { DotStoryStage } from "@/components/home/dot-story-stage";
import { SiteFooter } from "@/components/site/site-footer";
import { SITE_META } from "@/lib/site-meta";

export default function HomePage() {
  return (
    <main data-no-wipe>
      <DotStoryStage />

      <section className="outro-section" id="founder" aria-label="Live application and company">
        <div className="outro-grid">
          <div>
            <p className="outro-kicker">live product &amp; open code</p>
            <h1 className="outro-heading">
              Test the memory engine live in your browser.
            </h1>
            <p className="outro-sub">
              Open the Pulse + Atlas Sandbox with zero signup and zero API keys.
              Switch user state, inspect anchor-aware decay, edit memories, and
              copy the generated continuity pack, or browse dated AI tools on ZBS Index.
            </p>
            <div className="outro-cta-row">
              <Link href={SITE_META.routes.app} className="z-btn-primary">
                Launch /app Sandbox
              </Link>
              <Link href={SITE_META.routes.preview} className="z-btn-secondary">
                Install Pulse MCP
              </Link>
              <a
                href={SITE_META.routes.indexExternal}
                target="_blank"
                rel="noopener noreferrer"
                className="z-btn-secondary"
              >
                Browse ZBS Index ↗
              </a>
            </div>
          </div>

          <aside className="founder-card" aria-label="Founder and company verification">
            <div className="founder-head">
              <h2 className="founder-name">{SITE_META.founder.name}</h2>
              <span className="founder-entity">
                {SITE_META.legalName} · {SITE_META.jurisdiction}
              </span>
            </div>
            <p className="founder-bio">{SITE_META.founder.bio}</p>
            <div className="founder-links">
              <a
                href={SITE_META.founder.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="founder-link-pill"
              >
                LinkedIn ↗
              </a>
              <a
                href={SITE_META.founder.links.githubPersonal}
                target="_blank"
                rel="noopener noreferrer"
                className="founder-link-pill"
              >
                GitHub @nikshilov ↗
              </a>
              <a
                href={SITE_META.founder.links.githubOrg}
                target="_blank"
                rel="noopener noreferrer"
                className="founder-link-pill"
              >
                GitHub @zbs-gg ↗
              </a>
              <a
                href={SITE_META.founder.links.writing}
                target="_blank"
                rel="noopener noreferrer"
                className="founder-link-pill"
              >
                nik.care ↗
              </a>
              <a
                href={`mailto:${SITE_META.founder.links.emailPersonal}`}
                className="founder-link-pill"
              >
                {SITE_META.founder.links.emailPersonal}
              </a>
            </div>
          </aside>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
