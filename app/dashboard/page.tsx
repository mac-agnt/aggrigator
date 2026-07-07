import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { KeyosProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { verifySessionToken } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/session";

export default function DashboardPage() {
  const session = verifySessionToken(cookies().get(SESSION_COOKIE)?.value);

  if (!session) {
    redirect("/login?next=/dashboard");
  }

  return (
    <KeyosProvider
      account={{
        fullName: session.name,
        email: session.email,
        business: session.business || "",
      }}
    >
      <AppShell />
    </KeyosProvider>
  );
}
