import { ResolveResponse, Offer } from "@vinegar/shared";

interface State {
  result: ResolveResponse | null;
  loading: boolean;
  error: string | null;
  activeTab: "exact" | "possible";
  avoidRetailers: string[];
  sortBy: "total" | "price" | "availability";
}

let state: State = {
  result: null,
  loading: false,
  error: null,
  activeTab: "exact",
  avoidRetailers: [],
  sortBy: "total",
};

const API_URL = "http://localhost:3001";

async function getCurrentTabUrl(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: "GET_CURRENT_URL" }, (response) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response.url);
      }
    });
  });
}

async function fetchOffers(url: string): Promise<void> {
  state.loading = true;
  state.error = null;
  state.result = null;
  render();

  try {
    const response = await fetch(`${API_URL}/api/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to fetch offers");
    }

    state.result = await response.json();
    state.activeTab = state.result!.matches.exact.length > 0 ? "exact" : "possible";
  } catch (err) {
    state.error =
      err instanceof Error ? err.message : "An error occurred";
  } finally {
    state.loading = false;
    render();
  }
}

function filterOffers(offers: Offer[]): Offer[] {
  let filtered = offers.filter(
    (o) => !state.avoidRetailers.includes(o.retailer)
  );

  filtered.sort((a, b) => {
    if (state.sortBy === "total") {
      const aTotal = a.total ?? Infinity;
      const bTotal = b.total ?? Infinity;
      return aTotal - bTotal;
    } else if (state.sortBy === "price") {
      const aPrice = a.price ?? Infinity;
      const bPrice = b.price ?? Infinity;
      return aPrice - bPrice;
    }
    return 0;
  });

  return filtered;
}

function renderOfferCard(offer: Offer): string {
  const total = offer.total
    ? `${offer.currency}$${offer.total.toFixed(2)}`
    : offer.price
    ? `${offer.currency}$${offer.price.toFixed(2)}`
    : "N/A";

  return `
    <a href="${offer.retailerUrl}" target="_blank" class="offer-card">
      <div class="offer-header">
        <span class="offer-retailer">${offer.retailer}</span>
        <span class="offer-badge ${
          offer.confidence === "exact" ? "badge-exact" : "badge-possible"
        }">
          ${offer.confidence === "exact" ? "Exact" : "Possible"}
        </span>
      </div>
      <div class="offer-price">${total}</div>
      <div class="offer-evidence">
        Matched on: ${offer.evidence.matchedOn.join(", ")}
      </div>
      ${
        offer.availability
          ? `<div class="offer-availability">${offer.availability}</div>`
          : ""
      }
    </a>
  `;
}

function renderFilters(): string {
  if (!state.result) return "";

  const allRetailers = [
    ...new Set([
      ...state.result.matches.exact.map((o: Offer) => o.retailer),
      ...state.result.matches.possible.map((o: Offer) => o.retailer),
    ]),
  ];

  const retailerCheckboxes = allRetailers
    .map(
      (r) => `
    <div class="checkbox-group">
      <input 
        type="checkbox" 
        id="avoid-${r}" 
        ${state.avoidRetailers.includes(r) ? "checked" : ""}
        onchange="toggleRetailer('${r}')"
      />
      <label for="avoid-${r}">${r}</label>
    </div>
  `
    )
    .join("");

  return `
    <div class="filters">
      <div class="filter-group">
        <label class="filter-label">Sort by</label>
        <select onchange="setSortBy(this.value)" style="width: 100%; padding: 6px; border: 1px solid #e5e7eb; border-radius: 4px;">
          <option value="total" ${state.sortBy === "total" ? "selected" : ""}>Total Price</option>
          <option value="price" ${state.sortBy === "price" ? "selected" : ""}>Item Price</option>
        </select>
      </div>
      ${
        retailerCheckboxes
          ? `<div class="filter-group">
        <label class="filter-label">Avoid retailers</label>
        ${retailerCheckboxes}
      </div>`
          : ""
      }
    </div>
  `;
}

function render(): void {
  const root = document.getElementById("root")!;

  if (state.loading) {
    root.innerHTML = `
      <div class="loading">
        <div class="spinner"></div>
        <div>Analyzing page...</div>
      </div>
    `;
    return;
  }

  if (state.error) {
    root.innerHTML = `
      <div class="container">
        <div class="header">
          <h1>Vinegar</h1>
        </div>
        <button class="button" onclick="handleAnalyzeClick()">Analyze this page</button>
        <div class="error">${state.error}</div>
      </div>
    `;
    return;
  }

  if (!state.result) {
    root.innerHTML = `
      <div class="container">
        <div class="header">
          <h1>Vinegar</h1>
        </div>
        <button class="button" onclick="handleAnalyzeClick()">Analyze this page</button>
        <p style="text-align: center; font-size: 13px; color: #6b7280; margin-top: 16px;">
          Click "Analyze this page" to find the same product at other retailers
        </p>
      </div>
    `;
    return;
  }

  const exactOffers = filterOffers(state.result.matches.exact);
  const possibleOffers = filterOffers(state.result.matches.possible);

  const exactCount = exactOffers.length;
  const possibleCount = possibleOffers.length;

  const exactActive = state.activeTab === "exact" ? "active" : "";
  const possibleActive = state.activeTab === "possible" ? "active" : "";

  let offersHtml = "";
  if (state.activeTab === "exact" && exactOffers.length > 0) {
    offersHtml = exactOffers.map((o) => renderOfferCard(o)).join("");
  } else if (state.activeTab === "possible" && possibleOffers.length > 0) {
    offersHtml = possibleOffers.map((o) => renderOfferCard(o)).join("");
  } else {
    offersHtml = `<div class="empty-state">No offers found in this category</div>`;
  }

  root.innerHTML = `
    <div class="container">
      <div class="header">
        <h1>Vinegar</h1>
      </div>
      <button class="button" onclick="handleAnalyzeClick()">Re-analyze</button>
      ${renderFilters()}
      <div class="tab-buttons">
        <button class="tab-button ${exactActive}" onclick="setActiveTab('exact')">
          Exact (${exactCount})
        </button>
        <button class="tab-button ${possibleActive}" onclick="setActiveTab('possible')">
          Possible (${possibleCount})
        </button>
      </div>
      <div class="offer-list">
        ${offersHtml}
      </div>
    </div>
  `;
}

async function handleAnalyzeClick(): Promise<void> {
  try {
    const url = await getCurrentTabUrl();
    await fetchOffers(url);
  } catch (err) {
    state.error =
      err instanceof Error ? err.message : "Failed to get tab URL";
    render();
  }
}

function setActiveTab(tab: "exact" | "possible"): void {
  state.activeTab = tab;
  render();
}

function toggleRetailer(retailer: string): void {
  if (state.avoidRetailers.includes(retailer)) {
    state.avoidRetailers = state.avoidRetailers.filter((r) => r !== retailer);
  } else {
    state.avoidRetailers.push(retailer);
  }
  render();
}

function setSortBy(value: string): void {
  state.sortBy = value as "total" | "price" | "availability";
  render();
}

// Initial render
render();

// Make functions globally available
declare global {
  function handleAnalyzeClick(): Promise<void>;
  function setActiveTab(tab: "exact" | "possible"): void;
  function toggleRetailer(retailer: string): void;
  function setSortBy(value: string): void;
}

(window as any).handleAnalyzeClick = handleAnalyzeClick;
(window as any).setActiveTab = setActiveTab;
(window as any).toggleRetailer = toggleRetailer;
(window as any).setSortBy = setSortBy;
