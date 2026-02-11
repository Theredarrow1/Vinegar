"use client";

import { Offer } from "@vinegar/shared";

interface OfferCardProps {
  offer: Offer;
}

export default function OfferCard({ offer }: OfferCardProps) {
  return (
    <a
      href={offer.retailerUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-white rounded-lg shadow hover:shadow-lg transition p-4"
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-gray-900">{offer.retailer}</h4>
            <span
              className={`text-xs px-2 py-1 rounded ${
                offer.confidence === "exact"
                  ? "bg-green-100 text-green-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {offer.confidence === "exact" ? "Exact Match" : "Possible Match"}
            </span>
          </div>

          <div className="text-sm text-gray-600 mb-2">
            <p>
              Evidence:{" "}
              <span className="font-medium">
                {offer.evidence.matchedOn.join(", ")}
              </span>
            </p>
          </div>

          {offer.availability && (
            <p className="text-sm text-gray-500">{offer.availability}</p>
          )}
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">
            {offer.total !== null ? (
              <>
                {offer.currency}${offer.total.toFixed(2)}
              </>
            ) : offer.price !== null ? (
              <>
                {offer.currency}${offer.price.toFixed(2)}
              </>
            ) : (
              "N/A"
            )}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {offer.price && offer.shipping !== null ? (
              <>
                ${offer.price.toFixed(2)} + ${offer.shipping.toFixed(2)}{" "}
                shipping
              </>
            ) : offer.shipping !== null ? (
              <>+${offer.shipping.toFixed(2)} shipping</>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    </a>
  );
}
