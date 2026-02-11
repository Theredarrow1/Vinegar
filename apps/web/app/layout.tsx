import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Vinegar - Compare Product Prices",
  description: "Find the same products at different retailers and compare prices",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        {children}
      </body>
    </html>
  );
}
