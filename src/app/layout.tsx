import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bel'Art | Costura Artesanal por Anabela Correia · Gouveia",
  description:
    "Babetes, kits de muda, mochilas e sacos únicos, cosidos um a um por Anabela Correia em Gouveia. Tecidos macios, estampados cheios de histórias e peças feitas por encomenda.",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-PT" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Karla:wght@300..600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FAF6F2] text-[#2C2420]">
        {children}
      </body>
    </html>
  );
}
