import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bendy Briefing",
  description:
    "Your daily nonpartisan news briefing with left and right perspectives",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-[var(--card-border)] py-4">
          <div className="mx-auto max-w-2xl px-4">
            <a href="/" className="no-underline">
              <h1
                className="text-center text-3xl font-bold tracking-tight"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Bendy Briefing
              </h1>
            </a>
            <p
              className="mt-1 text-center text-sm"
              style={{ color: "var(--muted)" }}
            >
              Your daily nonpartisan news briefing
            </p>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-8">{children}</main>
        <footer
          className="border-t border-[var(--card-border)] py-6 text-center text-sm"
          style={{ color: "var(--muted)" }}
        >
          <div className="mx-auto max-w-2xl px-4">
            <a href="/archive" className="hover:underline" style={{ color: "var(--muted)" }}>
              Archive
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
