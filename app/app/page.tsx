import type { Metadata } from "next";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SandboxWorkspace } from "@/components/sandbox/sandbox-workspace";

export const metadata: Metadata = {
  title: "Pulse + Atlas Live Sandbox",
  description:
    "Interactive browser sandbox for Pulse state-aware agent memory and Atlas open-loop tracking by ZBS GG LLC. Zero login, zero API keys, local storage only.",
};

export default function AppSandboxPage() {
  return (
    <>
      <SiteHeader variant="workspace" />
      <main data-no-wipe>
        <SandboxWorkspace />
      </main>
      <SiteFooter />
    </>
  );
}
