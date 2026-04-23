"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/lib/language-context";
import { 
  Shirt, 
  ShoppingBag, 
  Filter,
  ChevronLeft,
  Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sheet, SheetContent } from "@/components/ui/sheet";

// Sample products (will come from Supabase later)
const products = [
  {
    id: 1,
    key: "prod1",
    price: 350,
    type: "tshirt",
    sizes: ["S", "M", "L", "XL"],
    colors: ["white", "black", "navy"],
    image: null,
  },
  {
    id: 2,
    key: "prod2",
    price: 550,
    type: "hoodie",
    sizes: ["M", "L", "XL", "XXL"],
    colors: ["black", "grey", "beige"],
    image: null,
  },
  {
    id: 3,
    key: "prod3",
    price: 320,
    type: "tshirt",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["white", "black", "grey"],
    image: null,
  },
  {
    id: 4,
    key: "prod4",
    price: 480,
    type: "hoodie",
    sizes: ["S", "M", "L", "XL"],
    colors: ["navy", "black", "red"],
    image: null,
  },
  {
    id: 5,
    key: "prod5",
    price: 380,
    type: "tshirt",
    sizes: ["M", "L", "XL"],
    colors: ["beige", "brown", "white"],
    image: null,
  },
  {
    id: 6,
    key: "prod6",
    price: 620,
    type: "hoodie",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: ["black", "grey"],
    image: null,
  },
];

// Color keys for translation
const colorKeys: Record<string, string> = {
  white: "white",
  black: "black",
  grey: "grey",
  navy: "navy",
  red: "red",
  beige: "beige",
  brown: "brown",
};

export default function ShopPage() {
  const { t, lang, dir } = useLanguage();
  
  const [filters, setFilters] = useState({
    type: "all",
    priceRange: "all",
    sizes: [] as string[],
    colors: [] as string[],
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Filter products
  const filteredProducts = products.filter((product) => {
    // Type filter
    if (filters.type !== "all" && product.type !== filters.type) return false;
    
    // Search filter (search by translated name)
    if (searchQuery && !t(product.key as "prod1" | "prod2" | "prod3" | "prod4" | "prod5" | "prod6").toLowerCase().includes(searchQuery.toLowerCase())) return false;
    
    // Price filter
    if (filters.priceRange !== "all") {
      const [min, max] = filters.priceRange.split("-").map(Number);
      if (max) {
        if (product.price < min || product.price > max) return false;
      } else {
        if (product.price < min) return false;
      }
    }
    
    // Size filter
    if (filters.sizes.length > 0) {
      if (!filters.sizes.some((size) => product.sizes.includes(size))) return false;
    }
    
    return true;
  });

  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Product Type */}
      <div>
        <h3 className="font-semibold mb-3">{t("productType")}</h3>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="type-all" 
              checked={filters.type === "all"}
              onCheckedChange={() => setFilters({ ...filters, type: "all" })}
            />
            <Label htmlFor="type-all">{lang === "ar" ? "الكل" : "All"}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox 
              id="type-tshirt" 
              checked={filters.type === "tshirt"}
              onCheckedChange={() => setFilters({ ...filters, type: "tshirt" })}
            />
            <Label htmlFor="type-tshirt">{t("tshirt")}</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox 
              id="type-hoodie" 
              checked={filters.type === "hoodie"}
              onCheckedChange={() => setFilters({ ...filters, type: "hoodie" })}
            />
            <Label htmlFor="type-hoodie">{t("hoodie")}</Label>
          </div>
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-semibold mb-3">{t("price")}</h3>
        <Select 
          value={filters.priceRange || "all"} 
          onValueChange={(value) => setFilters({ ...filters, priceRange: value || "all" })}
        >
          <SelectTrigger>
            <SelectValue placeholder={lang === "ar" ? "كل الأسعار" : "All Prices"} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{lang === "ar" ? "كل الأسعار" : "All Prices"}</SelectItem>
            <SelectItem value="0-300">{lang === "ar" ? "أقل من ٣٠٠ ج.م" : "Under 300 EGP"}</SelectItem>
            <SelectItem value="300-500">{lang === "ar" ? "٣٠٠ - ٥٠٠ ج.م" : "300 - 500 EGP"}</SelectItem>
            <SelectItem value="500-999">{lang === "ar" ? "٥٠٠+ ج.م" : "500+ EGP"}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Sizes */}
      <div>
        <h3 className="font-semibold mb-3">{t("availableSizes")}</h3>
        <div className="flex flex-wrap gap-2">
          {["S", "M", "L", "XL", "XXL"].map((size) => (
            <button
              key={size}
              onClick={() => {
                const newSizes = filters.sizes.includes(size)
                  ? filters.sizes.filter((s) => s !== size)
                  : [...filters.sizes, size];
                setFilters({ ...filters, sizes: newSizes });
              }}
              className={`w-10 h-10 rounded-md border text-sm font-medium transition-colors ${
                filters.sizes.includes(size)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background border-border hover:border-primary"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Reset Filters */}
      <Button 
        variant="outline" 
        className="w-full"
        onClick={() => setFilters({ type: "all", priceRange: "all", sizes: [], colors: [] })}
      >
        {t("resetFilters")}
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-2">
          {t("shopTitle")}
        </h1>
        <p className="text-muted-foreground">
          {t("shopSubtitle")}
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchProducts")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pr-10"
          />
        </div>
        
        {/* Mobile Filter Button */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <Button 
            variant="outline" 
            className="sm:hidden"
            onClick={() => setIsOpen(true)}
          >
            <Filter className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
            {t("filterProducts")}
          </Button>
          <SheetContent side="right" className="w-[300px]">
            <div className="mt-8">
              <FilterSidebar />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex gap-8">
        {/* Sidebar - Desktop */}
        <aside className="hidden sm:block w-64 shrink-0">
          <FilterSidebar />
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          <div className="mb-4 text-sm text-muted-foreground">
            {t("showing")} {filteredProducts.length} {t("products")}
          </div>
          
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <Shirt className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">{t("noProducts")}</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <Link key={product.id} href={`/shop/${product.id}`}>
                  <Card className="group overflow-hidden hover:shadow-lg transition-all cursor-pointer h-full">
                    <div className="aspect-square bg-muted relative overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                        <Shirt className="h-20 w-20 opacity-20" />
                      </div>
                      <Badge className="absolute top-3 left-3 bg-primary/90">
                        {product.type === "tshirt" ? t("tshirt") : t("hoodie")}
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                        {t(product.key as "prod1" | "prod2" | "prod3" | "prod4" | "prod5" | "prod6")}
                      </h3>
                      <div className="flex items-center gap-2 mb-3">
                        {product.colors.slice(0, 3).map((color) => (
                          <span
                            key={color}
                            className="text-xs px-2 py-1 bg-muted rounded-full"
                          >
                            {t(colorKeys[color] as "white" | "black" | "grey" | "navy" | "red" | "beige" | "brown")}
                          </span>
                        ))}
                        {product.colors.length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{product.colors.length - 3}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-primary text-lg">
                          {t("priceEGP").replace("{price}", String(product.price))}
                        </span>
                        <Button size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <ShoppingBag className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                          {t("addToCart")}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
