import ClientBg from "@/components/client-bg";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Crumbs } from "@/components/crumbs";
import { EyeHero } from "@/components/eye/hero";
import { EyeHowItWorks } from "@/components/eye/how-it-works";
import { EyeAbout } from "@/components/eye/about";
import { EyeInstall } from "@/components/eye/install";
import { Share } from "@/components/site/share";

export const metadata = {
  title: "eye — zbs.gg",
  description:
    "ZBS Eye — eternal memory for your Mac. Continuously records your screen (and audio during meetings) on-device: OCR, transcription, hybrid search, timeline, Ask over a local LLM. 100% local, no cloud, no account, no subscription. Free to download for Apple Silicon.",
};

const repoUrl = "https://github.com/zbs-gg/eye";

const shareText =
  "ZBS Eye — eternal memory for your Mac. it records your screen + audio on-device and remembers everything. 100% local: no cloud, no account, no subscription. free to download.";
const shareUrl = "https://zbs.gg/eye";

export default function EyePage() {
  return (
    <>
      <ClientBg
        src="/eye-hero.mp4"
        fallbackSrc="/pulse-demo.mp4"
        cellSize={8}
        mouseGlowEnabled
        mouseGlowIntensity={0.16}
        mouseGlowRadius={200}
        contrastAdjust={1.0}
        brightnessAdjust={-0.24}
        vignetteIntensity={0.85}
      />

      <SiteHeader variant="flow" />

      <main className="page">

        <Crumbs
          trail={[
            { label: "zbs.gg", href: "/" },
            { label: "eye" },
          ]}
        />

        <EyeHero />

        <EyeHowItWorks />

        <EyeAbout />

        <EyeInstall />

        <section className="evidence" id="share">
          <Share text={shareText} url={shareUrl} label="share the eye" />
        </section>

        <SiteFooter />
      </main>
    </>
  );
}
