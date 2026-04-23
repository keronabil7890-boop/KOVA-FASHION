"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  Shirt,
  Sparkles,
  Minus,
  Plus,
  Send,
  User,
  Palette,
  Type,
  Truck,
  RotateCcw,
  BadgeCheck,
  Check,
  X,
  Move,
  GripVertical,
  Upload,
  ImageIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/language-context"
import { LanguageSwitcher } from "@/components/language-switcher"
import { OrderDialog } from "@/components/order-dialog"

type StyleKind = "tshirt" | "hoodie"
type ViewKind = "product" | "fitting"
type SideKind = "front" | "back"
type TextSize = "sm" | "md" | "lg"

type TextLayer = {
  id: string
  kind: "text"
  text: string
  color: string
  size: TextSize
  side: SideKind
  /** position as percentage of the preview stage (0-100) */
  x: number
  y: number
}

type ImageLayer = {
  id: string
  kind: "image"
  src: string
  name: string
  side: SideKind
  /** position as percentage of the preview stage (0-100) */
  x: number
  y: number
  /** width as percentage of the preview stage (5-80) */
  width: number
  /** natural aspect ratio so we can preserve proportions */
  aspect: number
}

type AnyLayer = TextLayer | ImageLayer

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB
const ALLOWED_UPLOAD_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml", "image/webp"]

const COLORS: { name: string; value: string; hex: string; key: string }[] = [
  { name: "White", value: "white", hex: "#FFFFFF", key: "white" },
  { name: "Black", value: "black", hex: "#111111", key: "black" },
  { name: "Navy", value: "navy", hex: "#1B3B6F", key: "navy" },
]

const SIZES = ["S", "M", "L", "XL", "XXL"] as const
const TEXT_COLORS = ["#FFFFFF", "#111111", "#E86A5C", "#D4A534", "#2D5DA8", "#2E5E3E"]

const TEXT_SIZE_CLASS: Record<TextSize, string> = {
  sm: "text-sm sm:text-base",
  md: "text-lg sm:text-2xl",
  lg: "text-2xl sm:text-4xl",
}

function uid() {
  return Math.random().toString(36).slice(2, 9)
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function Customizer() {
  const { t, dir, lang } = useLanguage()
  const [style, setStyle] = useState<StyleKind>("tshirt")
  const [view, setView] = useState<ViewKind>("product")
  const [side, setSide] = useState<SideKind>("front")
  const [color, setColor] = useState(COLORS[1]) // black default
  const [size, setSize] = useState<(typeof SIZES)[number]>("M")
  const [qty, setQty] = useState(1)
  const [orderOpen, setOrderOpen] = useState(false)

  // Multi-layer system (text + image)
  const [textLayers, setTextLayers] = useState<TextLayer[]>([])
  const [imageLayers, setImageLayers] = useState<ImageLayer[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function addTextLayer() {
    const newLayer: TextLayer = {
      id: uid(),
      kind: "text",
      text: "",
      color: color.value === "white" ? "#111111" : "#FFFFFF",
      size: "md",
      side,
      x: 50,
      y: side === "front" ? 44 : 38,
    }
    setTextLayers((prev) => [...prev, newLayer])
    setSelectedId(newLayer.id)
  }

  function updateTextLayer(id: string, patch: Partial<TextLayer>) {
    setTextLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  }

  function removeTextLayer(id: string) {
    setTextLayers((prev) => prev.filter((l) => l.id !== id))
    setSelectedId((prev) => (prev === id ? null : prev))
  }

  function updateImageLayer(id: string, patch: Partial<ImageLayer>) {
    setImageLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  }

  function removeImageLayer(id: string) {
    setImageLayers((prev) => prev.filter((l) => l.id !== id))
    setSelectedId((prev) => (prev === id ? null : prev))
  }

  function handleFilePick(file: File) {
    setUploadError(null)
    if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) {
      setUploadError(t("imageInvalid"))
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(t("imageTooLarge"))
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const src = reader.result as string
      // Read natural dimensions to preserve aspect ratio
      const img = new window.Image()
      img.onload = () => {
        const aspect = img.naturalWidth / img.naturalHeight || 1
        const newLayer: ImageLayer = {
          id: uid(),
          kind: "image",
          src,
          name: file.name,
          side,
          x: 50,
          y: side === "front" ? 44 : 38,
          width: 28,
          aspect,
        }
        setImageLayers((prev) => [...prev, newLayer])
        setSelectedId(newLayer.id)
      }
      img.onerror = () => setUploadError(t("imageInvalid"))
      img.src = src
    }
    reader.onerror = () => setUploadError(t("imageInvalid"))
    reader.readAsDataURL(file)
  }

  // Real product photography for each style / color / side / view combination
  const images = {
    tshirt: {
      white: {
        product: { front: "/tshirt-front.jpg", back: "/tshirt-back-white.jpg" },
        fitting: { front: "/model-tshirt.jpg", back: "/model-tshirt-back-white.jpg" },
      },
      black: {
        product: { front: "/tshirt-black.jpg", back: "/tshirt-back-black.jpg" },
        fitting: { front: "/model-tshirt-black.jpg", back: "/model-tshirt-back-black.jpg" },
      },
    },
    hoodie: {
      white: {
        product: { front: "/hoodie-front.jpg", back: "/hoodie-back-white.jpg" },
        fitting: { front: "/model-hoodie.jpg", back: "/model-hoodie-back-white.jpg" },
      },
      black: {
        product: { front: "/hoodie-black.jpg", back: "/hoodie-back-black.jpg" },
        fitting: { front: "/model-hoodie-black.jpg", back: "/model-hoodie-back-black.jpg" },
      },
    },
  } as const

  const imgSrc = images[style][color.value as "white" | "black"][view][side]

  const visibleTextLayers = textLayers.filter((l) => l.side === side)
  const visibleImageLayers = imageLayers.filter((l) => l.side === side)

  // Human-readable summary of filled-in text layers and uploaded images
  const textSummary = textLayers
    .filter((l) => l.text.trim())
    .map((l) => `${l.side === "front" ? t("front") : t("back")}: "${l.text}"`)
    .join(" · ")
  const imageSummary = imageLayers.length
    ? `${imageLayers.length} ${t("customImage").toLowerCase()}${imageLayers.length > 1 ? "s" : ""}`
    : ""
  const layersSummary = [textSummary, imageSummary].filter(Boolean).join(" · ")

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-neutral-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-[#FAF7F2]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white">
              <Shirt className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <div className="font-serif text-lg font-semibold tracking-tight">{t("brand")}</div>
              <div className="hidden text-[10px] uppercase tracking-[0.2em] text-neutral-500 sm:block">
                {t("tagline")}
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-6 text-xs text-neutral-600 md:flex">
            <span className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" />
              {t("freeShipping")}
            </span>
            <span className="flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" />
              {t("returns")}
            </span>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-500">
          <Step n={1} label={t("step1")} />
          <Divider />
          <Step n={2} label={t("step2")} />
          <Divider />
          <Step n={3} label={t("step3")} />
          <Divider />
          <Step n={4} label={t("step4")} />
        </div>
      </div>

      {/* Main Grid */}
      <main className="mx-auto grid max-w-7xl gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:gap-10 lg:px-8">
        {/* Preview */}
        <section className="lg:sticky lg:top-24 lg:h-fit">
          <Tabs value={view} onValueChange={(v) => setView(v as ViewKind)}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <TabsList className="h-11 rounded-full bg-white p-1 shadow-sm ring-1 ring-neutral-200">
                <TabsTrigger
                  value="product"
                  className="gap-2 rounded-full px-4 data-[state=active]:bg-neutral-900 data-[state=active]:text-white"
                >
                  <Sparkles className="h-4 w-4" />
                  {t("productView")}
                </TabsTrigger>
                <TabsTrigger
                  value="fitting"
                  className="gap-2 rounded-full px-4 data-[state=active]:bg-neutral-900 data-[state=active]:text-white"
                >
                  <User className="h-4 w-4" />
                  {t("virtualFitting")}
                </TabsTrigger>
              </TabsList>

              {/* Front / Back toggle */}
              <div className="flex h-11 items-center rounded-full bg-white p-1 shadow-sm ring-1 ring-neutral-200">
                <button
                  type="button"
                  onClick={() => setSide("front")}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition",
                    side === "front" ? "bg-neutral-900 text-white" : "text-neutral-600",
                  )}
                >
                  {t("front")}
                </button>
                <button
                  type="button"
                  onClick={() => setSide("back")}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-sm font-medium transition",
                    side === "back" ? "bg-neutral-900 text-white" : "text-neutral-600",
                  )}
                >
                  {t("back")}
                </button>
              </div>
            </div>

            <TabsContent value="product" className="mt-0">
              <PreviewStage
                src={imgSrc}
                textLayers={visibleTextLayers}
                imageLayers={visibleImageLayers}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onMoveText={(id, x, y) => updateTextLayer(id, { x, y })}
                onMoveImage={(id, x, y) => updateImageLayer(id, { x, y })}
                label={`${t("productPreview")} · ${side === "front" ? t("front") : t("back")}`}
              />
            </TabsContent>

            <TabsContent value="fitting" className="mt-0">
              <PreviewStage
                src={imgSrc}
                textLayers={visibleTextLayers}
                imageLayers={visibleImageLayers}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onMoveText={(id, x, y) => updateTextLayer(id, { x, y })}
                onMoveImage={(id, x, y) => updateImageLayer(id, { x, y })}
                label={`${t("fitPreview")} · ${side === "front" ? t("front") : t("back")}`}
                isFitting
              />
            </TabsContent>
          </Tabs>

          {/* Drag hint */}
          {(visibleTextLayers.some((l) => l.text.trim()) || visibleImageLayers.length > 0) && (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-neutral-500">
              <Move className="h-3.5 w-3.5" />
              {t("dragHint")}
            </div>
          )}

          {/* Bottom facts */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Fact icon={<BadgeCheck className="h-4 w-4" />} text={t("madeWith")} />
            <Fact icon={<Truck className="h-4 w-4" />} text={t("freeShipping")} />
            <Fact icon={<RotateCcw className="h-4 w-4" />} text={t("returns")} />
          </div>
        </section>

        {/* Controls */}
        <section className="space-y-6">
          {/* Style */}
          <Panel title={t("style")} icon={<Shirt className="h-4 w-4" />}>
            <div className="grid grid-cols-2 gap-3">
              <StyleCard
                active={style === "tshirt"}
                onClick={() => setStyle("tshirt")}
                label={t("tshirt")}
                img="/tshirt-front.jpg"
              />
              <StyleCard
                active={style === "hoodie"}
                onClick={() => setStyle("hoodie")}
                label={t("hoodie")}
                img="/hoodie-front.jpg"
              />
            </div>
          </Panel>

          {/* Color */}
          <Panel
            title={t("color")}
            icon={<Palette className="h-4 w-4" />}
            right={
              <span className="text-xs text-neutral-500">
                {t("selectedColor")}:{" "}
                <span className="font-medium text-neutral-800">{t(color.key as "white" | "black" | "navy")}</span>
              </span>
            }
          >
            <div className="grid grid-cols-2 gap-3">
              {COLORS.map((c) => {
                const selected = c.value === color.value
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c)}
                    aria-label={t(c.key as "white" | "black" | "navy")}
                    aria-pressed={selected}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl border bg-white p-3 text-start transition",
                      selected
                        ? "border-neutral-900 ring-2 ring-neutral-900/10"
                        : "border-neutral-200 hover:border-neutral-400",
                    )}
                  >
                    <span
                      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-black/10 shadow-inner"
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && (
                        <Check
                          className={cn(
                            "h-4 w-4",
                            c.value === "white" ? "text-neutral-900" : "text-white",
                          )}
                        />
                      )}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium text-neutral-900">{t(c.key as "white" | "black" | "navy")}</span>
                      <span className="text-[11px] text-neutral-500">{c.hex}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </Panel>

          {/* Text - multi layer */}
          <Panel
            title={t("customText")}
            icon={<Type className="h-4 w-4" />}
            right={
              <Button
                type="button"
                size="sm"
                onClick={addTextLayer}
                className="h-8 gap-1.5 rounded-full bg-neutral-900 px-3 text-xs hover:bg-neutral-800"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("addText")}
              </Button>
            }
          >
            {textLayers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-500">
                {t("noTextYet")}
              </div>
            ) : (
              <div className="space-y-3">
                {textLayers.map((layer, idx) => (
                  <TextLayerCard
                    key={layer.id}
                    layer={layer}
                    index={idx + 1}
                    selected={selectedId === layer.id}
                    onSelect={() => setSelectedId(layer.id)}
                    onChange={(patch) => updateTextLayer(layer.id, patch)}
                    onRemove={() => removeTextLayer(layer.id)}
                    t={t}
                    dir={dir}
                  />
                ))}
              </div>
            )}
          </Panel>

          {/* Image upload - multi layer */}
          <Panel
            title={t("customImage")}
            icon={<ImageIcon className="h-4 w-4" />}
            right={
              <Button
                type="button"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 gap-1.5 rounded-full bg-neutral-900 px-3 text-xs hover:bg-neutral-800"
              >
                <Upload className="h-3.5 w-3.5" />
                {t("uploadImage")}
              </Button>
            }
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFilePick(file)
                // Allow re-uploading the same file
                e.target.value = ""
              }}
            />

            {imageLayers.length === 0 ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center transition hover:border-neutral-400 hover:bg-neutral-100"
              >
                <Upload className="h-5 w-5 text-neutral-400" />
                <span className="text-sm text-neutral-600">{t("noImageYet")}</span>
                <span className="text-[11px] text-neutral-400">{t("uploadHint")}</span>
              </button>
            ) : (
              <div className="space-y-3">
                {imageLayers.map((layer, idx) => (
                  <ImageLayerCard
                    key={layer.id}
                    layer={layer}
                    index={idx + 1}
                    selected={selectedId === layer.id}
                    onSelect={() => setSelectedId(layer.id)}
                    onChange={(patch) => updateImageLayer(layer.id, patch)}
                    onRemove={() => removeImageLayer(layer.id)}
                    t={t}
                  />
                ))}
              </div>
            )}

            {uploadError && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {uploadError}
              </div>
            )}
          </Panel>

          {/* Size */}
          <Panel title={t("size")}>
            <div className="grid grid-cols-5 gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-medium transition",
                    size === s
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </Panel>

          {/* Summary / CTA */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs uppercase tracking-wider text-neutral-500">{t("summary")}</div>
                <div className="mt-1 truncate text-sm text-neutral-700">
                  {style === "tshirt" ? t("tshirt") : t("hoodie")} · {t(color.key as "white" | "black" | "navy")} · {size}
                </div>
              </div>
              <div className="shrink-0 rounded-full bg-neutral-900 px-3 py-1 text-[11px] font-medium text-white">
                {t("priceOnRequest")}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center rounded-full border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="flex h-11 w-11 items-center justify-center text-neutral-700 hover:text-neutral-900 disabled:opacity-40"
                  disabled={qty <= 1}
                  aria-label="decrease"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(qty + 1)}
                  className="flex h-11 w-11 items-center justify-center text-neutral-700 hover:text-neutral-900"
                  aria-label="increase"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                onClick={() => setOrderOpen(true)}
                className="h-12 flex-1 gap-2 rounded-full bg-neutral-900 text-base font-medium hover:bg-neutral-800"
              >
                <Send className="h-4 w-4" />
                {t("requestQuote")}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <OrderDialog
        open={orderOpen}
        onOpenChange={setOrderOpen}
        design={{
          style,
          color: t(color.key as "white" | "black" | "navy"),
          size,
          quantity: qty,
          customText: layersSummary || undefined,
          language: lang,
        }}
        summaryLine={`${style === "tshirt" ? t("tshirt") : t("hoodie")} · ${t(color.key as "white" | "black" | "navy")} · ${size} · ×${qty}${
          layersSummary ? ` · ${layersSummary}` : ""
        }`}
      />
    </div>
  )
}

/* ---------- sub-components ---------- */

function PreviewStage({
  src,
  textLayers,
  imageLayers,
  selectedId,
  onSelect,
  onMoveText,
  onMoveImage,
  label,
  isFitting,
}: {
  src: string
  textLayers: TextLayer[]
  imageLayers: ImageLayer[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onMoveText: (id: string, x: number, y: number) => void
  onMoveImage: (id: string, x: number, y: number) => void
  label: string
  isFitting?: boolean
}) {
  const stageRef = useRef<HTMLDivElement>(null)

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#C9C2B4] via-[#BDB5A5] to-[#A8A090] shadow-sm ring-1 ring-neutral-300">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.18)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/15 to-transparent" />

      <div
        ref={stageRef}
        className="relative mx-auto aspect-[4/5] w-full max-w-xl"
        onPointerDown={(e) => {
          // Deselect when clicking blank area
          if (e.target === e.currentTarget) onSelect(null)
        }}
      >
        <Image
          key={src}
          src={src || "/placeholder.svg"}
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 640px"
          className="pointer-events-none object-contain animate-in fade-in duration-300"
        />

        {/* Image layers render BELOW text so text reads cleanly on top */}
        {imageLayers.map((layer) => (
          <DraggableImage
            key={layer.id}
            layer={layer}
            selected={selectedId === layer.id}
            onSelect={() => onSelect(layer.id)}
            onMove={(x, y) => onMoveImage(layer.id, x, y)}
            stageRef={stageRef}
            isFitting={isFitting}
          />
        ))}

        {textLayers.map((layer) =>
          layer.text.trim() ? (
            <DraggableText
              key={layer.id}
              layer={layer}
              selected={selectedId === layer.id}
              onSelect={() => onSelect(layer.id)}
              onMove={(x, y) => onMoveText(layer.id, x, y)}
              stageRef={stageRef}
              isFitting={isFitting}
            />
          ) : null,
        )}
      </div>

      <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-neutral-700 shadow-sm ring-1 ring-neutral-200 backdrop-blur">
        {label}
      </div>
    </div>
  )
}

function DraggableImage({
  layer,
  selected,
  onSelect,
  onMove,
  stageRef,
  isFitting,
}: {
  layer: ImageLayer
  selected: boolean
  onSelect: () => void
  onMove: (x: number, y: number) => void
  stageRef: React.RefObject<HTMLDivElement | null>
  isFitting?: boolean
}) {
  const dragStart = useRef<{
    pointerX: number
    pointerY: number
    layerX: number
    layerY: number
    rectW: number
    rectH: number
  } | null>(null)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation()
    onSelect()
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    dragStart.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      layerX: layer.x,
      layerY: layer.y,
      rectW: rect.width,
      rectH: rect.height,
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return
    const { pointerX, pointerY, layerX, layerY, rectW, rectH } = dragStart.current
    const dx = ((e.clientX - pointerX) / rectW) * 100
    const dy = ((e.clientY - pointerY) / rectH) * 100
    onMove(clamp(layerX + dx, 10, 90), clamp(layerY + dy, 10, 90))
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    dragStart.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
  }

  // Constrain width so fitting view looks realistic on a chest/back
  const maxWidth = isFitting ? Math.min(layer.width, 32) : layer.width

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "absolute cursor-move select-none touch-none rounded-sm transition-[outline]",
        selected
          ? "outline outline-2 outline-offset-2 outline-neutral-900/70"
          : "outline outline-1 outline-offset-2 outline-transparent hover:outline-neutral-900/30",
      )}
      style={{
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        transform: "translate(-50%, -50%)",
        width: `${maxWidth}%`,
      }}
    >
      <div
        className="relative w-full"
        style={{ paddingBottom: `${100 / layer.aspect}%` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={layer.src || "/placeholder.svg"}
          alt={layer.name}
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-contain"
          style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.08))" }}
        />
      </div>
    </div>
  )
}

function DraggableText({
  layer,
  selected,
  onSelect,
  onMove,
  stageRef,
  isFitting,
}: {
  layer: TextLayer
  selected: boolean
  onSelect: () => void
  onMove: (x: number, y: number) => void
  stageRef: React.RefObject<HTMLDivElement | null>
  isFitting?: boolean
}) {
  const dragStart = useRef<{
    pointerX: number
    pointerY: number
    layerX: number
    layerY: number
    rectW: number
    rectH: number
  } | null>(null)

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation()
    onSelect()
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    dragStart.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      layerX: layer.x,
      layerY: layer.y,
      rectW: rect.width,
      rectH: rect.height,
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return
    const { pointerX, pointerY, layerX, layerY, rectW, rectH } = dragStart.current
    const dx = ((e.clientX - pointerX) / rectW) * 100
    const dy = ((e.clientY - pointerY) / rectH) * 100
    onMove(clamp(layerX + dx, 10, 90), clamp(layerY + dy, 10, 90))
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    dragStart.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
  }

  // Keep fitting-view text narrower so it sits realistically on the chest/back
  const maxWidth = isFitting ? "26%" : "44%"

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "absolute flex cursor-move select-none items-center justify-center rounded-md px-2 py-1 text-center transition-[box-shadow,outline] touch-none",
        selected
          ? "outline outline-2 outline-offset-2 outline-neutral-900/70"
          : "outline outline-1 outline-offset-2 outline-transparent hover:outline-neutral-900/30",
      )}
      style={{
        left: `${layer.x}%`,
        top: `${layer.y}%`,
        transform: "translate(-50%, -50%)",
        color: layer.color,
        maxWidth,
        textShadow: "0 1px 1px rgba(0,0,0,0.08)",
      }}
    >
      <span
        className={cn(
          "pointer-events-none font-serif font-semibold leading-none tracking-tight whitespace-pre-wrap break-words",
          TEXT_SIZE_CLASS[layer.size],
        )}
        style={{ letterSpacing: "0.01em" }}
      >
        {layer.text}
      </span>
    </div>
  )
}

function TextLayerCard({
  layer,
  index,
  selected,
  onSelect,
  onChange,
  onRemove,
  t,
  dir,
}: {
  layer: TextLayer
  index: number
  selected: boolean
  onSelect: () => void
  onChange: (patch: Partial<TextLayer>) => void
  onRemove: () => void
  t: (k: any) => string
  dir: "ltr" | "rtl"
}) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "rounded-xl border bg-white p-3 transition",
        selected
          ? "border-neutral-900 ring-2 ring-neutral-900/10"
          : "border-neutral-200 hover:border-neutral-400",
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-600">
          <GripVertical className="h-3.5 w-3.5 text-neutral-400" />
          {t("textLayer")} #{index}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label={t("deleteText")}
          title={t("deleteText")}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <Input
        value={layer.text}
        onChange={(e) => onChange({ text: e.target.value.slice(0, 32) })}
        placeholder={t("textPlaceholder")}
        maxLength={32}
        className="h-10 rounded-lg border-neutral-200 bg-white"
        dir={dir}
        onFocus={onSelect}
      />

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <Label className="mb-1.5 block text-[11px] text-neutral-600">{t("side")}</Label>
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-0.5">
            {(["front", "back"] as SideKind[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange({ side: s })
                }}
                className={cn(
                  "flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition",
                  layer.side === s ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600",
                )}
              >
                {t(s)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label className="mb-1.5 block text-[11px] text-neutral-600">{t("textSize")}</Label>
          <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-0.5">
            {(["sm", "md", "lg"] as TextSize[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onChange({ size: s })
                }}
                className={cn(
                  "flex-1 rounded-md px-2 py-1 text-[11px] font-medium uppercase transition",
                  layer.size === s ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <Label className="mb-1.5 block text-[11px] text-neutral-600">{t("textColor")}</Label>
        <div className="flex items-center gap-2">
          {TEXT_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onChange({ color: c })
              }}
              className={cn(
                "h-6 w-6 rounded-full ring-1 ring-black/10 transition",
                layer.color === c && "ring-2 ring-offset-2 ring-neutral-900",
              )}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ImageLayerCard({
  layer,
  index,
  selected,
  onSelect,
  onChange,
  onRemove,
  t,
}: {
  layer: ImageLayer
  index: number
  selected: boolean
  onSelect: () => void
  onChange: (patch: Partial<ImageLayer>) => void
  onRemove: () => void
  t: (k: any) => string
}) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "rounded-xl border bg-white p-3 transition",
        selected
          ? "border-neutral-900 ring-2 ring-neutral-900/10"
          : "border-neutral-200 hover:border-neutral-400",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-neutral-600">
          <GripVertical className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
          <span className="shrink-0">
            {t("imageLayer")} #{index}
          </span>
          <span className="truncate text-neutral-400">· {layer.name}</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
          aria-label={t("deleteText")}
          title={t("deleteText")}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-start gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={layer.src || "/placeholder.svg"} alt={layer.name} className="h-full w-full object-contain" />
        </div>

        <div className="flex-1 space-y-3">
          <div>
            <Label className="mb-1.5 block text-[11px] text-neutral-600">{t("side")}</Label>
            <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-0.5">
              {(["front", "back"] as SideKind[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onChange({ side: s })
                  }}
                  className={cn(
                    "flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition",
                    layer.side === s ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-600",
                  )}
                >
                  {t(s)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <Label className="text-[11px] text-neutral-600">{t("imageSize")}</Label>
              <span className="text-[11px] tabular-nums text-neutral-500">{Math.round(layer.width)}%</span>
            </div>
            <input
              type="range"
              min={8}
              max={70}
              step={1}
              value={layer.width}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onChange({ width: Number(e.target.value) })}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-neutral-900"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function Panel({
  title,
  icon,
  right,
  children,
}: {
  title: string
  icon?: React.ReactNode
  right?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {icon && <span className="text-neutral-700">{icon}</span>}
          <h3 className="text-sm font-semibold tracking-wide text-neutral-900 uppercase">{title}</h3>
        </div>
        {right}
      </div>
      {children}
    </div>
  )
}

function StyleCard({
  active,
  onClick,
  label,
  img,
}: {
  active: boolean
  onClick: () => void
  label: string
  img: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-white text-start transition",
        active ? "border-neutral-900 ring-2 ring-neutral-900/5" : "border-neutral-200 hover:border-neutral-400",
      )}
    >
      <div className="relative aspect-[5/4] w-full bg-neutral-50">
        <Image src={img || "/placeholder.svg"} alt={label} fill className="object-contain p-2" />
        {active && (
          <div className="absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-white">
            <Check className="h-3.5 w-3.5" />
          </div>
        )}
      </div>
      <div className="px-3 py-2.5">
        <span className="text-sm font-medium">{label}</span>
      </div>
    </button>
  )
}

function Fact({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-[11px] text-neutral-700 sm:text-xs">
      <span className="text-neutral-500">{icon}</span>
      <span className="leading-tight">{text}</span>
    </div>
  )
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-medium text-white">
        {n}
      </span>
      <span className="text-neutral-700">{label}</span>
    </div>
  )
}

function Divider() {
  return <span className="h-px w-6 bg-neutral-300" />
}
