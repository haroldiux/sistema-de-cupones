import type { Metadata } from 'next';
import { Bodoni_Moda, Manrope } from 'next/font/google';
import './globals.css';

const serifFont = Bodoni_Moda({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
});

const sansFont = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Ceci Beauty Studio | Gift Cards & Club de Recompensas',
  description:
    'Tarjetas de regalo digitales con saldo preferencial, pago mediante código QR y club de recompensas exclusivo de Ceci Beauty Studio.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${serifFont.variable} ${sansFont.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#0b0a09] text-[#f5efe6] selection:bg-[#d0ae72]/30 selection:text-[#f5efe6]">
        {children}
      </body>
    </html>
  );
}
