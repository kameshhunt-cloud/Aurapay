import { PageShell } from "@/components/layout/page-shell";

export default function ExperienceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PageShell>{children}</PageShell>;
}
