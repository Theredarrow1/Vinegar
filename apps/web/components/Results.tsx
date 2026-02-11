"use client";

import { Offer, ResolveResponse } from "@vinegar/shared";
import OfferCard from "./OfferCard";
import Filters from "./Filters";

interface ResultsProps {
  result: ResolveResponse;
  avoidRetailers: string[];
  onAvoidRetailersChange: (retailers: string[]) => void;
  avoidCompanies: string[];
  onAvoidCompaniesChange: (companies: string[]) => void;
  hideMarketplaces: boolean;
  onHideMarketplacesChange: (hide: boolean) => void;
  sortBy: "total" | "price" | "availability";
  onSortByChange: (sort: "total" | "price" | "availability") => void;
  filterOffers: (offers: Offer[]) => Offer[];
}

export default function Results({
  result,
  avoidRetailers,
  onAvoidRetailersChange,
  avoidCompanies,
  onAvoidCompaniesChange,
  hideMarketplaces,
  onHideMarketplacesChange,
  sortBy,
  onSortByChange,
  filterOffers,
}: ResultsProps) {
  const exactOffers = filterOffers(result.matches.exact);
  const possibleOffers = filterOffers(result.matches.possible);

  const allRetailers = [
    ...new Set([
      ...result.matches.exact.map((o) => o.retailer),
      ...result.matches.possible.map((o) => o.retailer),
    ]),
  ];

  return (
    <div className="mt-8 space-y-6">
      {/* Product Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex gap-6">
          {result.product.image && (
            <img
              src={result.product.image}
              alt={result.product.title}
              className="w-32 h-32 object-cover rounded-lg"
            />
          )}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {result.product.title}
            </h2>
            <div className="text-sm text-gray-600 space-y-1">
              {result.product.brand && <p>Brand: {result.product.brand}</p>}
              {result.product.model && <p>Model: {result.product.model}</p>}
              {result.product.gtin && <p>GTIN: {result.product.gtin}</p>}
              {result.product.mpn && <p>MPN: {result.product.mpn}</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {result.notes.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <span className="font-semibold">Note:</span> {result.notes.join(" ")}
          </p>
        </div>
      )}

      {/* Filters */}
      <Filters
        allRetailers={allRetailers}
        avoidRetailers={avoidRetailers}
        onAvoidRetailersChange={onAvoidRetailersChange}
        avoidCompanies={avoidCompanies}
        onAvoidCompaniesChange={onAvoidCompaniesChange}
        hideMarketplaces={hideMarketplaces}
        onHideMarketplacesChange={onHideMarketplacesChange}
        sortBy={sortBy}
        onSortByChange={onSortByChange}
      />

      {/* Exact Matches */}
      {exactOffers.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Exact Matches ({exactOffers.length})
          </h3>
          <div className="space-y-3">
            {exactOffers.map((offer, idx) => (
              <OfferCard key={idx} offer={offer} />
            ))}
          </div>
        </div>
      )}

      {/* Possible Matches */}
      {possibleOffers.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Possible Matches ({possibleOffers.length})
          </h3>
          <div className="space-y-3">
            {possibleOffers.map((offer, idx) => (
              <OfferCard key={idx} offer={offer} />
            ))}
          </div>
        </div>
      )}

      {exactOffers.length === 0 && possibleOffers.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No offers found with current filters</p>
        </div>
      )}
    </div>
  );
}
