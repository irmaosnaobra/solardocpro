import "./globals.css";
export const metadata = { title: "SolarDoc Pro", description: "Documentos descomplicados em menos de 1 minuto" };
export default function RootLayout({ children }) {
  return (<html lang="pt-BR"><body className="bg-slate-50 text-slate-800 antialiased">{children}</body></html>);
}
