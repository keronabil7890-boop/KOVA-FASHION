"use client";

import Link from "next/link";
import Image from "next/image";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowLeft,
  Package
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/stores/cart-store";
import { toast } from "sonner";

export default function CartPage() {
  const { t, dir, lang } = useLanguage();
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();

  const handleRemoveItem = (id: string) => {
    removeItem(id);
    toast.success(t("itemRemoved"));
  };

  const handleClearCart = () => {
    clearCart();
    toast.success(t("clearCartSuccess"));
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto">
          <ShoppingBag className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-4">{t("cartEmpty")}</h1>
          <p className="text-muted-foreground mb-8">
            {t("cartEmptyDesc")}
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/shop">
              <Button className="w-full">
                <Package className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                {t("browseProducts")}
              </Button>
            </Link>
            <Link href="/design">
              <Button variant="outline" className="w-full">
                {t("createDesign")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-8">
        {t("cart")} ({items.length})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Image */}
                  <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center shrink-0">
                    {item.image || item.designData?.previewUrl ? (
                      <Image
                        src={item.image || item.designData?.previewUrl || ""}
                        alt={item.name}
                        width={96}
                        height={96}
                        className="object-cover rounded-lg"
                      />
                    ) : (
                      <Package className="h-10 w-10 text-muted-foreground" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {t("size")}: {item.size} | {t("color")}: {item.color}
                        </p>
                        {item.designData?.hasEmbroidery && (
                          <p className="text-sm text-primary">+ {t("embroideryShort")}</p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      {/* Price */}
                      <p className="font-bold text-lg">
                        {t("priceEGP").replace("{price}", String(item.price * item.quantity))}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outline"
            onClick={handleClearCart}
            className="w-full"
          >
            <Trash2 className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
            {t("clearCart")}
          </Button>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-4">{t("orderSummary")}</h2>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("subtotal")}</span>
                  <span>{t("priceEGP").replace("{price}", String(getTotalPrice()))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("shipping")}</span>
                  <span>{t("free")}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between font-bold text-lg mb-6">
                <span>{t("total")}</span>
                <span>{t("priceEGP").replace("{price}", String(getTotalPrice()))}</span>
              </div>

              <Link href="/checkout">
                <Button className="w-full" size="lg">
                  {t("checkout")}
                </Button>
              </Link>

              <Link href="/shop">
                <Button variant="outline" className="w-full mt-3">
                  <ArrowLeft className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                  {t("continueShopping")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
