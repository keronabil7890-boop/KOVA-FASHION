"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  MapPin, 
  Phone, 
  User, 
  CreditCard,
  Truck,
  CheckCircle,
  ArrowLeft
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/stores/cart-store";
import { toast } from "sonner";

const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "المنوفية",
  "الغربية",
  "الشرقية",
  "الدقهلية",
  "كفر الشيخ",
  "البحيرة",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "شمال سيناء",
  "جنوب سيناء",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { t, dir, lang } = useLanguage();
  const { items, getTotalPrice, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    altPhone: "",
    governorate: "",
    city: "",
    address: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form
      if (!formData.fullName || !formData.phone || !formData.governorate || !formData.address) {
        toast.error(t("requiredFields"));
        setIsSubmitting(false);
        return;
      }

      // Simulate order submission
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Clear cart
      clearCart();

      toast.success(t("orderSuccess"), {
        description: t("orderSuccessDesc"),
      });

      router.push("/");
    } catch {
      toast.error(t("orderError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-6" />
        <h1 className="text-2xl font-bold mb-4">{t("emptyCart")}</h1>
        <p className="text-muted-foreground mb-8">
          {t("emptyCartDesc")}
        </p>
        <Link href="/shop">
          <Button>
            <ArrowLeft className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
            {t("backToShopping")}
          </Button>
        </Link>
      </div>
    );
  }

  const subtotal = getTotalPrice();
  const shipping = 50;
  const total = subtotal + shipping;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-8">
        {t("checkoutTitle")}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5" />
                {t("contactInfo")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">
                    {t("fullName")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder={t("fullNamePlaceholder")}
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">
                    {t("phone")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder={t("phonePlaceholder")}
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="altPhone">{t("altPhone")} ({t("optional")})</Label>
                <Input
                  id="altPhone"
                  type="tel"
                  placeholder={t("phonePlaceholder")}
                  value={formData.altPhone}
                  onChange={(e) => setFormData({ ...formData, altPhone: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                {t("deliveryAddress")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="governorate">
                    {t("governorate")} <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.governorate}
                    onValueChange={(value) => setFormData({ ...formData, governorate: value || "" })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("selectGovernorate")} />
                    </SelectTrigger>
                    <SelectContent>
                      {GOVERNORATES.map((gov) => (
                        <SelectItem key={gov} value={gov}>
                          {gov}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">
                    {t("city")} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="city"
                    placeholder={t("cityPlaceholder")}
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">
                  {t("address")} <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="address"
                  placeholder={t("addressPlaceholder")}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">{t("notes")} ({t("optional")})</Label>
                <Textarea
                  id="notes"
                  placeholder={t("notesPlaceholder")}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                {t("paymentMethod")}
              </h2>

              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 space-x-reverse p-3 border rounded-lg cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="cod" id="cod" />
                  <Label htmlFor="cod" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      <div>
                        <p className="font-medium">{t("cashOnDelivery")}</p>
                        <p className="text-sm text-muted-foreground">
                          {t("payOnDelivery")}
                        </p>
                      </div>
                    </div>
                  </Label>
                </div>

                <div className="flex items-center space-x-3 space-x-reverse p-3 border rounded-lg cursor-pointer hover:bg-muted opacity-50">
                  <RadioGroupItem value="stripe" id="stripe" disabled />
                  <Label htmlFor="stripe" className="flex-1 cursor-not-allowed">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      <div>
                        <p className="font-medium">{t("creditCard")} ({t("soon")})</p>
                        <p className="text-sm text-muted-foreground">
                          {t("onlinePayment")}
                        </p>
                      </div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          <Button 
            type="submit" 
            className="w-full" 
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? t("processing") : `${t("orderNow")} - ${t("priceEGP").replace("{price}", String(total))}`}
          </Button>
        </form>

        {/* Order Summary */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">{t("orderSummary")}</h2>

              <div className="space-y-2 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>
                      {item.name} x {item.quantity}
                    </span>
                    <span>{t("priceEGP").replace("{price}", String(item.price * item.quantity))}</span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("subtotal")}</span>
                  <span>{t("priceEGP").replace("{price}", String(subtotal))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("shipping")}</span>
                  <span>{t("free")}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-bold text-lg">
                <span>{t("total")}</span>
                <span>{t("priceEGP").replace("{price}", String(total))}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
