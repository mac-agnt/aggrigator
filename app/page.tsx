import { KeyosProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

export default function Home() {
  return (
    <KeyosProvider>
      <AppShell />
    </KeyosProvider>
  );
}
