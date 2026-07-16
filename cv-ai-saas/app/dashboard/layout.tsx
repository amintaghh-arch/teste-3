import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "@/components/dashboard/LogoutButton";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      <header className="border-b border-line">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="font-display text-lg">
            CVBoost <span className="text-signal">AI</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/dashboard" className="text-muted hover:text-[#E7E9EE] hidden sm:inline">Tableau de bord</Link>
            <Link href="/dashboard/new-cv" className="text-muted hover:text-[#E7E9EE] hidden sm:inline">Nouveau CV</Link>
            <Link href="/dashboard/credits" className="font-mono text-xs border border-line rounded-full px-3 py-1.5 hover:border-signal transition-colors">
              {user.plan === "premium" ? "Premium - illimite" : `${user.credits} credits`}
            </Link>
            {user.isAdmin && (
              <Link href="/admin" className="text-muted hover:text-[#E7E9EE] hidden sm:inline">Admin</Link>
            )}
            <LogoutButton />
          </nav>
        </div>
      </header>
      <div className="max-w-6xl mx-auto px-6 py-10">{children}</div>
    </div>
  );
}
