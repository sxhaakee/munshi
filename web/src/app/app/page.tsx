import type { Metadata } from "next";
import { Suspense } from "react";
import { WorkspaceClient } from "@/components/WorkspaceClient";

export const metadata: Metadata = { title: "Workspace", robots: { index: false } };

export default function AppPage() {
  return (
    <Suspense>
      <WorkspaceClient />
    </Suspense>
  );
}
