import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JohnnyLaQualité - Accessoires Informatiques à Yaoundé",
  description: "Votre partenaire de confiance pour tous vos accessoires informatiques à Yaoundé. Qualité garantie, prix compétitifs, livraison rapide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Supprimer les attributs ajoutés par les extensions de navigateur
              document.addEventListener('DOMContentLoaded', function() {
                const body = document.body;
                if (body) {
                  body.removeAttribute('data-new-gr-c-s-check-loaded');
                  body.removeAttribute('data-gr-ext-installed');
                }
              });
            `,
          }}
        />
      </head>
      <body
        className="antialiased font-sans"
        suppressHydrationWarning={true}
      >
        {children}
      </body>
    </html>
  );
}
