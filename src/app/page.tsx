"use client"

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shirt, 
  Palette, 
  Truck, 
  Award, 
  Sparkles, 
  Clock,
  ArrowLeft,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";

export default function Home() {
  const { t, dir } = useLanguage();
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-muted/30 to-background">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Logo */}
            <div className="mb-8">
              <span className="text-6xl sm:text-7xl lg:text-8xl font-bold font-[family-name:var(--font-heading)] text-foreground tracking-tight">
                KOVA
              </span>
            </div>

            {/* Tagline */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-foreground mb-4">
              {t("wearYourWay")}
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8">
              {t("fromMindToShirt")}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/shop">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8">
                  {t("shopDesigns")}
                  <ChevronLeft className={dir === "rtl" ? "mr-2" : "ml-2" + " h-4 w-4"} />
                </Button>
              </Link>
              <Link href="/design">
                <Button size="lg" variant="outline" className="px-8">
                  <Palette className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                  {t("createYourOwn")}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronRight className="h-6 w-6 text-muted-foreground rotate-90" />
        </div>
      </section>

      {/* Featured Designs */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-4">
              {t("featuredDesigns")}
            </h2>
            <p className="text-muted-foreground">
              {t("latestDesigns")}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="group overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-muted relative">
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <Shirt className="h-16 w-16 opacity-20" />
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-1">{t("designTitle").replace("{n}", String(i))}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{t("cottonTshirt")}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">{t("priceEGP").replace("{price}", "350")}</span>
                    <Button size="sm" variant="ghost">
                      {t("addToCart")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/shop">
              <Button variant="outline">
                {t("viewAll")}
                <ArrowLeft className={dir === "rtl" ? "mr-2" : "ml-2" + " h-4 w-4"} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-4">
              {t("howItWorks")}
            </h2>
            <p className="text-muted-foreground">
              {t("step1Desc")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Shirt className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">1. {t("step1Title")}</h3>
              <p className="text-muted-foreground">
                {t("step1Desc")}
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Palette className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">2. {t("step2Title")}</h3>
              <p className="text-muted-foreground">
                {t("step2Desc")}
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Truck className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">3. {t("step3Title")}</h3>
              <p className="text-muted-foreground">
                {t("step3Desc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why KOVA */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-4">
              {t("whyKOVA")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="text-center p-6">
              <Award className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">{t("highQuality")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("qualityShort")}
              </p>
            </Card>

            <Card className="text-center p-6">
              <Sparkles className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">{t("uniqueDesign")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("uniqueShort")}
              </p>
            </Card>

            <Card className="text-center p-6">
              <Palette className="h-10 w-10 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">{t("professionalEmbroidery")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("embroideryShort")}
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-accent text-accent-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-4">
            {t("readyToDesign")}
          </h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            {t("startJourney")}
          </p>
          <Link href="/design">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8">
              {t("startDesignNow")}
              <Palette className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
