import Link from "next/link";
import { SITE_META } from "@/lib/site-meta";

export function SiteFooter() {
  return (
    <footer className="zbs-footer" id="contact" data-no-wipe>
      <div className="zbs-footer-grid">
        <div className="zbs-footer-col">
          <p className="zbs-footer-title">products</p>
          <ul>
            <li>
              <Link href={SITE_META.routes.eye}>ZBS Eye</Link>
            </li>
            <li>
              <a
                href={SITE_META.routes.researcherRepo}
                target="_blank"
                rel="noopener noreferrer"
              >
                ZBS Researcher ↗
              </a>
            </li>
            <li>
              <a
                href={SITE_META.routes.indexExternal}
                target="_blank"
                rel="noopener noreferrer"
              >
                ZBS Index ↗
              </a>
            </li>
          </ul>
        </div>

        <div className="zbs-footer-col">
          <p className="zbs-footer-title">developers</p>
          <ul>
            <li>
              <a
                href={SITE_META.founder.links.githubOrg}
                target="_blank"
                rel="noopener noreferrer"
              >
                github.com/zbs-gg ↗
              </a>
            </li>
            <li>
              <a
                href={SITE_META.routes.eyeRepo}
                target="_blank"
                rel="noopener noreferrer"
              >
                ZBS Eye repo ↗
              </a>
            </li>
            <li>
              <a
                href={SITE_META.routes.researcherRepo}
                target="_blank"
                rel="noopener noreferrer"
              >
                ZBS Researcher ↗
              </a>
            </li>
          </ul>
        </div>

        <div className="zbs-footer-col">
          <p className="zbs-footer-title">company</p>
          <ul>
            <li>{SITE_META.legalName}</li>
            <li>{SITE_META.jurisdiction}</li>
            <li>
              <Link href="/#founder">
                {SITE_META.founder.name} / Founder
              </Link>
            </li>
            <li>
              <a
                href={SITE_META.founder.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a
                href={SITE_META.founder.links.githubPersonal}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub @nikshilov ↗
              </a>
            </li>
            <li>
              <a
                href={SITE_META.founder.links.writing}
                target="_blank"
                rel="noopener noreferrer"
              >
                nik.care ↗
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE_META.founder.links.emailTeam}`}>
                {SITE_META.founder.links.emailTeam}
              </a>
            </li>
          </ul>
        </div>

        <div className="zbs-footer-col">
          <p className="zbs-footer-title">trust &amp; licensing</p>
          <ul>
            <li>Local-first software</li>
            <li>ZBS Eye: notarized macOS</li>
            <li>Researcher: MIT</li>
            <li>
              © {SITE_META.copyrightYear} {SITE_META.legalName}
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
