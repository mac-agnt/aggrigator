import { KeyosProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";

export default function Home() {
  return (
    <AuthGate>
      <KeyosProvider>
        <AppShell />
      </KeyosProvider>
    </AuthGate>
  );
}
