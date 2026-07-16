import Link from "next/link";

export default function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <Link href="/" className="font-display text-xl mb-8">
        CVBoost <span className="text-signal">AI</span>
      </Link>
      <div className="w-full max-w-sm bg-surface border border-line rounded-xl p-8">
        <h1 className="font-display text-2xl mb-1">{title}</h1>
        <p className="text-muted text-sm mb-6">{subtitle}</p>
        {children}
      </div>
    </main>
  );
}
