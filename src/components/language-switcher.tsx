"use client"

import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/lib/language-context"

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className="gap-2 rounded-full text-xs font-medium"
    >
      <Globe className="h-4 w-4" />
      <span>{lang === "ar" ? "English" : "العربية"}</span>
    </Button>
  )
}
