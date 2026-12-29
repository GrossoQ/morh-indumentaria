// components/shop/newsletter-form.tsx
"use client";

export function NewsletterForm() {
  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      className="flex w-full max-w-md flex-col items-stretch gap-3 sm:flex-row sm:items-center"
    >
      {/* TODO: conectar a API de newsletter / Resend */}
      <input
        type="email"
        required
        aria-label="Tu correo electrónico"
        placeholder="tuemail@ejemplo.com.ar"
        className="flex-1 rounded-full border border-mimo-outline-variant bg-mimo-surface-container-lowest px-5 py-3 font-body text-body-md text-mimo-on-surface placeholder:text-mimo-on-surface-variant focus:outline-none focus:ring-2 focus:ring-mimo-secondary dark:border-mimo-outline-variant-dark dark:bg-mimo-surface-container-lowest-dark dark:text-mimo-on-surface-dark dark:placeholder:text-mimo-on-surface-variant-dark"
      />
      <button
        type="submit"
        className="w-full whitespace-nowrap rounded-full bg-mimo-secondary px-6 py-3 font-label text-label-lg text-mimo-on-secondary transition-all duration-150 hover:opacity-90 active:scale-95 sm:w-auto dark:bg-mimo-secondary-dark dark:text-mimo-on-secondary-dark"
      >
        Suscribirme
      </button>
    </form>
  );
}