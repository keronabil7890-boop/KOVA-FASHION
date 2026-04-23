"use client";

import { useState } from "react";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock,
  Send,
  MessageCircle,
  CheckCircle
} from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function ContactPage() {
  const { t, dir, lang } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate submission - will connect to Supabase later
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    toast.success(t("messageSent"), {
      description: t("weWillReply"),
    });
    
    setFormData({ name: "", email: "", phone: "", message: "" });
    setIsSubmitting(false);
  };

  const contactInfo = [
    {
      icon: Phone,
      title: "الهاتف",
      value: "+20 1XX XXX XXXX",
      link: "tel:+201000000000",
    },
    {
      icon: Mail,
      title: "البريد الإلكتروني",
      value: "hello@kova-fashion.com",
      link: "mailto:hello@kova-fashion.com",
    },
    {
      icon: MapPin,
      title: "العنوان",
      value: "القاهرة، مصر",
      link: null,
    },
    {
      icon: Clock,
      title: "ساعات العمل",
      value: "السبت - الخميس: ٩ ص - ٦ م",
      link: null,
    },
  ];

  const socialLinks = [
    { name: "واتساب", icon: MessageCircle, link: "https://wa.me/201000000000" },
    { name: "إنستجرام", icon: MessageCircle, link: "https://instagram.com" },
    { name: "فيسبوك", icon: MessageCircle, link: "https://facebook.com" },
    { name: "تيك توك", icon: MessageCircle, link: "https://tiktok.com" },
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-4">
          {t("contactUs")}
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          {t("contactDesc")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Form */}
        <div>
          <Card>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">{t("yourName")} *</Label>
                    <Input
                      id="name"
                      placeholder={t("fullNamePlaceholder")}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">{t("yourPhone")} *</Label>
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
                  <Label htmlFor="email">{t("yourEmail")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("emailPlaceholder")}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">{t("yourMessage")} *</Label>
                  <Textarea
                    id="message"
                    placeholder={t("notesPlaceholder")}
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  size="lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    t("submitting")
                  ) : (
                    <>
                      <Send className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                      {t("sendMessage")}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Contact Info */}
        <div className="space-y-6">
          {/* Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {contactInfo.map((item) => (
              <Card key={item.title} className={item.link ? "cursor-pointer hover:border-primary transition-colors" : ""}>
                <CardContent className="p-4">
                  {item.link ? (
                    <a href={item.link} className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{item.title}</h3>
                        <p className="text-muted-foreground text-sm">{item.value}</p>
                      </div>
                    </a>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <item.icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{item.title}</h3>
                        <p className="text-muted-foreground text-sm">{item.value}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Social Links */}
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">{t("followUs")}</h3>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <social.icon className="h-4 w-4" />
                    <span className="text-sm">{social.name}</span>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick WhatsApp */}
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">{t("directContact")}</h3>
                  <p className="text-green-700 text-sm">{t("quickReply")}</p>
                </div>
              </div>
              <a 
                href="https://wa.me/201000000000" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Button className="w-full bg-green-500 hover:bg-green-600 text-white">
                  <MessageCircle className={dir === "rtl" ? "ml-2" : "mr-2" + " h-4 w-4"} />
                  {t("whatsappChat")}
                </Button>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
