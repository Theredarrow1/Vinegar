"use client";

import { useState } from "react";
import { ResolveResponse } from "@vinegar/shared";
import ProductForm from "@/components/ProductForm";
import Results from "@/components/Results";
import { Offer } from "@vinegar/shared";

export default function Home() {
  const [result, setResult] = useState<ResolveResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [avoidRetailers, setAvoidRetailers] = useState<string[]>([]);
  const [avoidCompanies, setAvoidCompanies] = useState<string[]>([]);
  const [hideMarketplaces, setHideMarketplaces] = useState(false);
  const [sortBy, setSortBy] = useState<"total" | "price" | "availability">(
    "total"
  );

  const handleSubmit = async (url: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
      const response = await fetch(`${apiUrl}/api/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch offers");
      }

      const data: ResolveResponse = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  const filterOffers = (offers: Offer[]): Offer[] => {
    let filtered = offers.filter((offer) => {
      if (avoidRetailers.includes(offer.retailer)) return false;
      if (hideMarketplaces && isMarketplace(offer.retailer)) return false;
      return true;
    });

    // Sort
    filtered = filtered.sort((a, b) => {
      if (sortBy === "total") {
        const aTotal = a.total ?? Infinity;
        const bTotal = b.total ?? Infinity;
        return aTotal - bTotal;
      } else if (sortBy === "price") {
        const aPrice = a.price ?? Infinity;
        const bPrice = b.price ?? Infinity;
        return aPrice - bPrice;
      }
      return 0;
    });

    return filtered;
  };

  const isMarketplace = (retailer: string): boolean => {
    const marketplaces = ["Amazon", "eBay", "Newegg"];
    return marketplaces.includes(retailer);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Vinegar</h1>
          <p className="text-lg text-gray-600">
            Compare product prices across retailers
          </p>
        </header>

        <div className="max-w-2xl mx-auto">
          <ProductForm onSubmit={handleSubmit} loading={loading} />

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              <p className="font-semibold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {result && (
            <Results
              result={result}
              avoidRetailers={avoidRetailers}
              onAvoidRetailersChange={setAvoidRetailers}
              avoidCompanies={avoidCompanies}
              onAvoidCompaniesChange={setAvoidCompanies}
              hideMarketplaces={hideMarketplaces}
              onHideMarketplacesChange={setHideMarketplaces}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              filterOffers={filterOffers}
            />
          )}
        </div>
      </div>
    </main>
  );
}
