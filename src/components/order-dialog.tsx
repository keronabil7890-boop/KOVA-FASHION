"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, CheckCircle2, Send } from "lucide-react"
import { useLanguage } from "@/lib/language-context"

export type OrderPayload = {
  customer: {
    fullName: string
    phone: string
    email: string
    address?: string
    notes?: string
  }
  design: {
    style: string
    color: string
    size: string
    quantity: number
    customText?: string
    textColor?: string
    textSize?: string
    language?: string
  }
}

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  design: OrderPayload["design"]
  summaryLine: string
}

type Status = "idle" | "submitting" | "success" | "error"

export function OrderDialog({ open, onOpenChange, design, summaryLine }: Props) {
  const { t, dir } = useLanguage()
  const [status, setStatus] = useState<Status>("idle")
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  })
  const [errorMsg, setErrorMsg] = useState("")

  function reset() {
    setForm({ fullName: "", phone: "", email: "", address: "", notes: "" })
    setStatus("idle")
    setErrorMsg("")
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      setTimeout(reset, 200)
    }
    onOpenChange(next)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status === "submitting") return

    setStatus("submitting")
    setErrorMsg("")

    // Build WhatsApp message
    const message = encodeURIComponent(
      `*New Order Request*\n\n` +
      `*Customer:*\n` +
      `Name: ${form.fullName.trim()}\n` +
      `Phone: ${form.phone.trim()}\n` +
      `Email: ${form.email.trim()}\n` +
      (form.address.trim() ? `Address: ${form.address.trim()}\n` : "") +
      (form.notes.trim() ? `Notes: ${form.notes.trim()}\n` : "") +
      `\n*Design Details:*\n` +
      `Style: ${design.style}\n` +
      `Color: ${design.color}\n` +
      `Size: ${design.size}\n` +
      `Quantity: ${design.quantity}\n` +
      (design.customText ? `Custom Text: ${design.customText}\n` : "") +
      (design.textColor ? `Text Color: ${design.textColor}\n` : "") +
      (design.textSize ? `Text Size: ${design.textSize}\n` : "")
    )

    // Public WhatsApp number (customer-facing)
    const publicWhatsApp = "01151445746"
    const whatsappUrl = `https://wa.me/${publicWhatsApp}?text=${message}`

    // Open WhatsApp
    window.open(whatsappUrl, "_blank")
    
    setStatus("success")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-0 sm:max-w-lg" dir={dir}>
        {status === "success" ? (
          <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-white">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-serif text-2xl font-semibold tracking-tight text-neutral-900">
                {t("orderSuccess")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                {t("orderSuccessDesc")}
              </p>
            </div>
            <Button
              onClick={() => handleOpenChange(false)}
              className="mt-2 h-11 w-full rounded-full bg-neutral-900 hover:bg-neutral-800"
            >
              {t("close")}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col">
            <DialogHeader className="border-b border-neutral-200 px-6 pb-4 pt-6 text-start">
              <DialogTitle className="font-serif text-xl font-semibold tracking-tight">
                {t("orderDialogTitle")}
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-neutral-600">
                {t("orderDialogDesc")}
              </DialogDescription>
            </DialogHeader>

            <div className="max-h-[60vh] space-y-4 overflow-y-auto px-6 py-5">
              {/* Order summary chip */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-xs">
                <div className="mb-0.5 uppercase tracking-wider text-neutral-500">
                  {t("orderDetails")}
                </div>
                <div className="font-medium text-neutral-800">{summaryLine}</div>
              </div>

              <Field
                id="fullName"
                label={t("fullName")}
                placeholder={t("fullNamePlaceholder")}
                required
                value={form.fullName}
                onChange={(v) => setForm((f) => ({ ...f, fullName: v }))}
                dir={dir}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="phone"
                  label={t("phone")}
                  placeholder={t("phonePlaceholder")}
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                  dir="ltr"
                />
                <Field
                  id="email"
                  label={t("email")}
                  placeholder={t("emailPlaceholder")}
                  required
                  type="email"
                  value={form.email}
                  onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                  dir="ltr"
                />
              </div>

              <Field
                id="address"
                label={t("address")}
                placeholder={t("addressPlaceholder")}
                value={form.address}
                onChange={(v) => setForm((f) => ({ ...f, address: v }))}
                dir={dir}
              />

              <div className="space-y-1.5">
                <Label htmlFor="notes" className="text-xs font-medium text-neutral-700">
                  {t("notes")}
                </Label>
                <Textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder={t("notesPlaceholder")}
                  rows={3}
                  className="resize-none rounded-xl border-neutral-200 bg-white"
                  dir={dir}
                />
              </div>

              {status === "error" && errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
            </div>

            <DialogFooter className="flex-row gap-2 border-t border-neutral-200 px-6 py-4 sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => handleOpenChange(false)}
                disabled={status === "submitting"}
                className="h-11 rounded-full"
              >
                {t("cancel")}
              </Button>
              <Button
                type="submit"
                disabled={status === "submitting"}
                className="h-11 flex-1 gap-2 rounded-full bg-neutral-900 text-white hover:bg-neutral-800 sm:flex-none sm:px-6"
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("submitting")}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {t("submitRequest")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

function Field({
  id,
  label,
  placeholder,
  required,
  type = "text",
  value,
  onChange,
  dir,
}: {
  id: string
  label: string
  placeholder?: string
  required?: boolean
  type?: string
  value: string
  onChange: (v: string) => void
  dir?: "ltr" | "rtl"
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-1 text-xs font-medium text-neutral-700">
        {label}
        {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="h-11 rounded-xl border-neutral-200 bg-white"
        dir={dir}
      />
    </div>
  )
}
