"use client";

import Image from "next/image";
import type { TServerSession } from "@/modules/server/auth-provider/auth-server";
import { PublicNavbar } from "@/modules/client/shared/navbar/PublicNavbar";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  Users,
  Key,
  Lock,
  Building2,
  LayoutDashboard,
  ArrowRight,
  CheckCircle2,
  Globe,
  Shield,
  Network,
  Layers,
  UserCheck,
  Activity,
  ChevronRight,
  RefreshCw,
  Database,
  Zap,
  Server,
} from "lucide-react";

// ── Hero Section ────────────────────────────────────────────────────────────

const TRUST_CHIPS = [
  "OAuth 2.1 Secured",
  "Role-Based Access",
  "Two-Factor Auth",
  "Multi-Clinic Ready",
];

function HeroSection({ session }: { session: TServerSession }) {
  return (
    <section className="relative overflow-hidden border-b bg-background">
      {/* Soft ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full opacity-[0.12] blur-3xl"
        style={{ backgroundColor: "oklch(0.72 0.15 165)" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          {/* Text */}
          <div className="space-y-8">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldCheck className="h-3 w-3" />
              Identity &amp; Access for DrGodly
            </Badge>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-tight">
                One secure identity for every{" "}
                <span className="text-primary">patient, doctor</span>, and
                care team
              </h1>
              <p className="max-w-lg text-lg text-muted-foreground">
                DrGodly&rsquo;s identity platform verifies every sign-in and
                enforces exactly who can see what — across consultations,
                records, and every connected app.
              </p>
            </div>

            {session ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button asChild size="lg">
                  <Link href="/admin">
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <p className="text-sm text-muted-foreground">
                  Signed in as{" "}
                  <span className="font-medium text-foreground">
                    {session.user.name}
                  </span>
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/auth/sign-in">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/auth/sign-up">Create Account</Link>
                </Button>
              </div>
            )}

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {TRUST_CHIPS.map((f) => (
                <span key={f} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Photo */}
          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            <div
              aria-hidden
              className="absolute -inset-6 rounded-3xl bg-linear-to-tr from-primary/10 via-transparent to-muted/20 blur-2xl"
            />
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border shadow-2xl">
              <Image
                src="/auth-bg.png"
                alt="A doctor reviewing a consultation on a tablet"
                fill
                sizes="(min-width: 1024px) 480px, 384px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Features Section ────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: Building2,
    title: "Multi-Clinic Support",
    description:
      "Manage multiple clinics and care teams with isolated organizations, memberships, and permission scopes.",
  },
  {
    icon: Shield,
    title: "Role-Based Care Access",
    description:
      "Define roles for doctors, nurses, and staff with granular permissions. DENY always overrides ALLOW for predictable access.",
  },
  {
    icon: Globe,
    title: "OAuth 2.1 & OIDC",
    description:
      "Acts as a full OAuth 2.1 authorization server, issuing access, refresh, and ID tokens to every connected DrGodly app.",
  },
  {
    icon: Key,
    title: "Session & Token Security",
    description:
      "JWT with configurable expiry, refresh token rotation, API keys, and instant revocation when access needs to change.",
  },
  {
    icon: Activity,
    title: "Audit-Ready Activity Logs",
    description:
      "Database-backed sessions and audit hooks, so you always know who accessed what, and when.",
  },
  {
    icon: UserCheck,
    title: "Two-Factor Authentication",
    description:
      "Email OTP 2FA and magic-link sign-in add an extra layer of protection for sensitive care data.",
  },
];

function FeaturesSection() {
  return (
    <section className="bg-muted/20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4">
            Platform Features
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Everything your care platform needs
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Purpose-built identity infrastructure for clinics, care teams,
            and every app patients and doctors rely on.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <Card
              key={title}
              className="group border bg-card transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader className="pb-3">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <CardTitle className="text-base">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── How It Works ────────────────────────────────────────────────────────────

const STEPS = [
  {
    step: "01",
    icon: UserCheck,
    title: "Verify Every Sign-In",
    description:
      "Email & password, social OAuth (GitHub, Google), magic links, and two-factor OTP keep every account secure.",
    items: ["Email & Password", "OAuth Providers", "Magic Links", "2FA / OTP"],
  },
  {
    step: "02",
    icon: Layers,
    title: "Assign Roles to Care Teams",
    description:
      "Create roles with fine-grained permissions scoped to a clinic or care team. Supports role inheritance.",
    items: [
      "Custom role definitions",
      "Permission inheritance",
      "Team-level scoping",
      "Dynamic access control",
    ],
  },
  {
    step: "03",
    icon: Lock,
    title: "Enforce Access on Every Request",
    description:
      "Every request is validated against effective permissions, with DENY always taking precedence.",
    items: [
      "Per-request validation",
      "DENY overrides ALLOW",
      "Cached permission sets",
      "API key enforcement",
    ],
  },
];

function HowItWorksSection() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4">
            How It Works
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple flow, powerful control
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Three phases that take every patient and doctor from sign-in to
            secure access.
          </p>
        </div>

        <div className="relative grid gap-6 lg:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, description, items }, i) => (
            <div key={step} className="relative">
              <Card className="h-full border bg-card">
                <CardHeader>
                  <div className="mb-2 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border bg-background">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-3xl font-bold text-muted-foreground/25">
                      {step}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed">
                    {description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              {/* Arrow connector (desktop) */}
              {i < STEPS.length - 1 && (
                <div className="absolute -right-3 top-9 z-10 hidden lg:flex">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full border bg-background shadow-sm">
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Use Cases ────────────────────────────────────────────────────────────────

const USE_CASES = [
  {
    icon: LayoutDashboard,
    title: "Telemedicine Consultations",
    description:
      "Verify doctors and patients before every video visit, with session-level access tied to their role.",
  },
  {
    icon: Building2,
    title: "Multi-Clinic Networks",
    description:
      "Each clinic gets its own organization, roles, and member list — fully isolated from every other tenant.",
  },
  {
    icon: Network,
    title: "Care Team Collaboration",
    description:
      "Doctors, nurses, and coordinators share patient context with permissions scoped to their exact role.",
  },
  {
    icon: Server,
    title: "Partner & Insurance Integrations",
    description:
      "Issue OAuth 2.1 tokens for service-to-service access, with scopes and audiences enforced consistently.",
  },
];

function UseCasesSection() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4">
            Use Cases
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Built for real-world care delivery
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            From a single clinic to a network of care teams and partners.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {USE_CASES.map(({ icon: Icon, title, description }) => (
            <Card
              key={title}
              className="flex gap-4 border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Security & Reliability ───────────────────────────────────────────────────

const SECURITY_ITEMS = [
  {
    icon: RefreshCw,
    title: "Token Rotation",
    desc: "Refresh tokens rotate automatically, with instant revocation when access needs to end.",
  },
  {
    icon: Shield,
    title: "Role Enforcement",
    desc: "Every protected action is checked against your role and permissions before it runs.",
  },
  {
    icon: Database,
    title: "Persistent Sessions",
    desc: "Sessions are stored securely and cached briefly for a fast, reliable experience.",
  },
  {
    icon: Lock,
    title: "Audit Support",
    desc: "Authentication events and permission changes are tracked for accountability.",
  },
  {
    icon: Zap,
    title: "Built to Scale",
    desc: "A clean, modular architecture that grows with your clinics, teams, and integrations.",
  },
  {
    icon: Users,
    title: "Least-Privilege Defaults",
    desc: "Every new account starts with guest-level access — elevated roles are granted explicitly.",
  },
];

function SecuritySection() {
  return (
    <section className="border-y bg-muted/20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4">
            Security &amp; Reliability
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Secure by design
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Every layer is designed with sensitive health data and
            predictable access in mind.
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4">
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border bg-background">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA Section ──────────────────────────────────────────────────────────────

function CtaSection({ session }: { session: TServerSession }) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Card className="overflow-hidden border text-center shadow-xl">
          {/* Subtle top accent */}
          <div className="h-1 w-full bg-linear-to-r from-primary/40 via-primary to-primary/40" />
          <CardContent className="px-8 py-12">
            <div className="mb-5 flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <ShieldCheck className="h-7 w-7 text-primary" />
              </div>
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Give every patient, doctor, and care team a secure way in
            </h2>
            <p className="mx-auto mt-4 max-w-md text-muted-foreground">
              DrGodly&rsquo;s identity platform is ready wherever you need
              it — web, mobile, and every connected app.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {session ? (
                <Button asChild size="lg">
                  <Link href="/admin">
                    <LayoutDashboard className="h-4 w-4" />
                    Access Platform
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg">
                    <Link href="/auth/sign-in">
                      Access Platform
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/auth/sign-up">Create Account</Link>
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────────

const FOOTER_LINKS = [
  { label: "API Docs", href: "/api/auth/reference" },
  { label: "Admin", href: "/admin" },
  { label: "Sign In", href: "/auth/sign-in" },
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

function FooterSection() {
  return (
    <footer className="border-t bg-muted/20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="flex items-center gap-2">
            <Image
              src="/drgodly-logo.jpeg"
              alt="DrGodly logo"
              width={24}
              height={24}
              className="h-6 w-6 rounded-md object-cover"
            />
            <span className="text-sm font-semibold tracking-tight">
              DrGodly
            </span>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </nav>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} DrGodly
          </p>
        </div>
      </div>
    </footer>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

function Home({ session }: { session: TServerSession }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNavbar session={session} />
      <main className="flex-1">
        <HeroSection session={session} />
        <FeaturesSection />
        <HowItWorksSection />
        <UseCasesSection />
        <SecuritySection />
        <CtaSection session={session} />
      </main>
      <FooterSection />
    </div>
  );
}

export default Home;
