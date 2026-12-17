// app/(shop)/contacto/page.tsx
import type { Metadata } from "next";
import { MessageCircle, Mail, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "Contacto | MORH Indumentaria",
  description: "Ponete en contacto con MORH Indumentaria.",
};

export default function ContactoPage() {
  return (
    <div className="container-page py-8 sm:py-12 max-w-2xl">
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Contacto
      </h1>
      
      <p className="text-gray-600 dark:text-gray-300 mb-8">
        ¿Tenés alguna consulta? Escribinos y te respondemos a la brevedad.
      </p>

      <div className="space-y-4">
        <a
          href="https://wa.me/5491100000000"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-brand-700"
        >
          <div className="rounded-full bg-green-100 p-3 dark:bg-green-900/30">
            <MessageCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">WhatsApp</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">+54 9 11 0000-0000</p>
          </div>
        </a>

        <a
          href="mailto:hola@morh.com.ar"
          className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-brand-300 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-brand-700"
        >
          <div className="rounded-full bg-brand-100 p-3 dark:bg-brand-900/30">
            <Mail className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">Email</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">hola@morh.com.ar</p>
          </div>
        </a>

        <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="rounded-full bg-accent-100 p-3 dark:bg-accent-900/30">
            <MapPin className="h-6 w-6 text-accent-600 dark:text-accent-400" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">Dirección</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">[completar con tu dirección]</p>
          </div>
        </div>
      </div>
    </div>
  );
}