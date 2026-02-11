"use client";

interface FiltersProps {
  allRetailers: string[];
  avoidRetailers: string[];
  onAvoidRetailersChange: (retailers: string[]) => void;
  avoidCompanies: string[];
  onAvoidCompaniesChange: (companies: string[]) => void;
  hideMarketplaces: boolean;
  onHideMarketplacesChange: (hide: boolean) => void;
  sortBy: "total" | "price" | "availability";
  onSortByChange: (sort: "total" | "price" | "availability") => void;
}

export default function Filters({
  allRetailers,
  avoidRetailers,
  onAvoidRetailersChange,
  hideMarketplaces,
  onHideMarketplacesChange,
  sortBy,
  onSortByChange,
}: FiltersProps) {
  const toggleRetailer = (retailer: string) => {
    if (avoidRetailers.includes(retailer)) {
      onAvoidRetailersChange(avoidRetailers.filter((r) => r !== retailer));
    } else {
      onAvoidRetailersChange([...avoidRetailers, retailer]);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="space-y-4">
        {/* Sorting */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Sort by
          </label>
          <select
            value={sortBy}
            onChange={(e) =>
              onSortByChange(e.target.value as "total" | "price" | "availability")
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="total">Total Price (lowest first)</option>
            <option value="price">Item Price (lowest first)</option>
            <option value="availability">Availability</option>
          </select>
        </div>

        {/* Hide Marketplaces */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="hide-marketplaces"
            checked={hideMarketplaces}
            onChange={(e) => onHideMarketplacesChange(e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="hide-marketplaces" className="text-sm text-gray-700">
            Hide marketplaces (Amazon, eBay, Newegg)
          </label>
        </div>

        {/* Avoid Retailers */}
        {allRetailers.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Avoid retailers
            </label>
            <div className="space-y-2">
              {allRetailers.map((retailer) => (
                <div key={retailer} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`avoid-${retailer}`}
                    checked={avoidRetailers.includes(retailer)}
                    onChange={() => toggleRetailer(retailer)}
                    className="rounded border-gray-300"
                  />
                  <label
                    htmlFor={`avoid-${retailer}`}
                    className="text-sm text-gray-700"
                  >
                    {retailer}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
