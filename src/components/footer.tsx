"use client";

import Link from "next/link";
// Custom Instagram Icon SVG
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="20" 
    height="20" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);
import { useLanguage } from "@/lib/language-context";

const socialLinks = [
  { href: "https://www.instagram.com/kova_fashion_wear?igsh=aXpnY210aG50aDNw", icon: InstagramIcon, label: "Instagram" },
  // TikTok will be added later when link is provided
];

export function Footer() {
  const { t, lang } = useLanguage();

  const footerLinks = {
    shop: [
      { href: "/shop", label: t("readyDesigns") },
      { href: "/design", label: t("createDesign") },
      { href: "/my-designs", label: t("myDesigns") },
    ],
    support: [
      { href: "/contact", label: t("contact") },
      { href: "/faq", label: t("faq") },
      { href: "/shipping", label: t("shipping") },
    ],
    legal: [
      { href: "/privacy", label: t("privacyPolicy") },
      { href: "/terms", label: t("termsOfUse") },
    ],
  };

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center">
              <span className="text-2xl font-bold font-[family-name:var(--font-heading)]">
                KOVA
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              {t("footerSlogan")}
            </p>
            <p className="text-sm text-muted-foreground">
              {t("footerDesc")}
            </p>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-semibold mb-4">{t("footerShop")}</h3>
            <ul className="space-y-2">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-semibold mb-4">{t("footerSupport")}</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Social */}
          <div>
            <h3 className="font-semibold mb-4">{t("footerFollowUs")}</h3>
            <div className="flex gap-4 mb-6">
              {socialLinks.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-gradient-to-r hover:from-purple-500 hover:via-pink-500 hover:to-orange-400 hover:text-white transition-all"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </Link>
              ))}
            </div>
            <ul className="space-y-2">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} KOVA Fashion Wear. {t("footerRights")}.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
