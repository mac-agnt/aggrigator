import { KeyosProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

export default function DashboardPage() {
  return (
    <KeyosProvider>
      <AppShell />
    </KeyosProvider>
  );
}
