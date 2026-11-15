import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import type { ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

interface NavLink {
  href: string;
  label: string;
}

interface SocialLink extends NavLink {
  icon: ReactNode;
}

const CONTACT_EMAIL = "contact@mlai-research-bd.org";

const iconProps: SVGProps<SVGSVGElement> = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const navLinks: NavLink[] = [
  { href: "/research", label: "Research" },
  { href: "/publications", label: "Publications" },
  { href: "/courses", label: "Courses" },
  { href: "/about", label: "About" },
  { href: "/members", label: "Team" },
  { href: "/careers", label: "Careers" },
];

const legalLinks: NavLink[] = [
  { href: "#", label: "Privacy" },
  { href: "#", label: "Terms" },
];

const socialLinks: SocialLink[] = [
  {
    href: "#",
    label: "Facebook",
    icon: (
      <svg {...iconProps}>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    href: "#",
    label: "LinkedIn",
    icon: (
      <svg {...iconProps}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    href: `mailto:${CONTACT_EMAIL}`,
    label: "Email",
    icon: <Mail className="h-4 w-4" aria-hidden />,
  },
];

const linkClass = cn(
  "rounded-sm text-zinc-400 outline-none transition-colors duration-200 hover:text-zinc-50",
  "focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0F]",
);

export default function Footer() {
  return (
    <footer className="mt-16 border-t md:mt-24 border-white/5 bg-[#090A0F]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 py-10 md:flex-row md:justify-between md:gap-8 md:py-8">
          <Link href="/" className={cn("flex items-center gap-2.5", linkClass)}>
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-primary">
              <Image
                src="/logo.png"
                alt="ML & AI Research Lab Logo"
                width={28}
                height={28}
                className="scale-[1.15] brightness-0"
              />
            </span>
            <span className="text-sm font-semibold tracking-tight text-zinc-50">ML & AI Research Lab</span>
          </Link>

          <nav aria-label="Footer" className="flex max-w-xs flex-wrap justify-center gap-x-5 gap-y-3 text-sm md:max-w-none md:gap-x-6">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:-mr-2">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className={cn(linkClass, "flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/5")}
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse items-center gap-3 border-t border-white/5 py-6 text-xs text-zinc-500 sm:flex-row sm:justify-between sm:py-5">
          <p>&copy; 2026 ML & AI Research Lab BD</p>
          <div className="flex gap-5">
            {legalLinks.map((link) => (
              <Link key={link.label} href={link.href} className={cn(linkClass, "text-zinc-500")}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
