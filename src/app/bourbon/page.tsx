export const dynamic = "force-dynamic";

// ─── Types ───────────────────────────────────────────────────────────────────

interface StoreResult {
  in_stock: boolean;
  checked_at: string;
  last_in_stock?: string;
}

interface BottleEntry {
  retail: number | null;
  secondary: number | null;
  stores: Record<string, StoreResult>;
}

interface ResultsMeta {
  last_updated: string;
  stores: string[];
}

interface BourbonResults {
  _meta?: ResultsMeta;
  [bottle: string]: BottleEntry | ResultsMeta | undefined;
}

interface LotteryItem {
  store: string;
  name: string;
  url?: string;
  type: string;
  note?: string;
  date?: string;
  datetime?: string;
}

interface LotteryResults {
  checked_at: string;
  active: LotteryItem[];
}

// ─── Data ────────────────────────────────────────────────────────────────────

async function fetchGithubJson(filename: string): Promise<unknown | null> {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(
      `https://api.github.com/repos/bhoogs/Morning-News-Digest/contents/${filename}`,
      {
        headers: {
          Authorization: `token ${token}`,
          Accept: "application/vnd.github.v3+json",
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const content = Buffer.from(data.content.replace(/\n/g, ""), "base64").toString("utf-8");
    return JSON.parse(content);
  } catch {
    return null;
  }
}

async function getBourbonResults(): Promise<BourbonResults | null> {
  return fetchGithubJson("bourbon-results.json") as Promise<BourbonResults | null>;
}

async function getLotteryResults(): Promise<LotteryResults | null> {
  return fetchGithubJson("bourbon-lottery-results.json") as Promise<LotteryResults | null>;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const BOTTLE_INFO: Record<string, string> = {
  "Blanton's Single Barrel": "Buffalo Trace · 93 proof\nSingle barrel, numbered & dated\nFirst commercially released single barrel bourbon (1984)",
  "Blanton's Straight from the Barrel": "Buffalo Trace · ~130 proof (cask strength)\nUncut & unfiltered · Originally Japanese market\nAmong the most allocated BT expressions",
  "Eagle Rare 10": "Buffalo Trace · 90 proof · 10 year\nSingle barrel · Consistently top-rated\nAmong the most accessible allocated bourbons",
  "Rock Hill Farms": "Buffalo Trace · 100 proof\nSingle barrel · Age International label\nSame distillery as Blanton's & Eagle Rare",
  "E.H. Taylor Small Batch": "Buffalo Trace · 100 proof · Bottled-in-bond\nNamed for bourbon regulation pioneer E.H. Taylor Jr.\nBlend of select barrels from Warehouse C",
  "E.H. Taylor Single Barrel": "Buffalo Trace · 100 proof · Bottled-in-bond\nSingle barrel · Each barrel hand-selected",
  "E.H. Taylor Straight Rye": "Buffalo Trace · 100 proof · Bottled-in-bond\nRye whiskey in the Taylor lineup\nRare among Buffalo Trace allocated releases",
  "George T. Stagg": "Buffalo Trace · ~130+ proof (cask strength)\nAnnual fall BTAC release\nFrequently rated #1 whiskey in the world",
  "William Larue Weller": "Buffalo Trace · ~125+ proof (cask strength)\nAnnual fall BTAC release · Wheated bourbon\nThe inspiration behind Pappy Van Winkle",
  "Eagle Rare 17 Year": "Buffalo Trace · 90 proof · 17 year\nAnnual fall BTAC release · Single barrel\nOne of the most age-stated allocated releases",
  "Sazerac 18 Year Rye": "Buffalo Trace · 90 proof · 18 year rye\nAnnual fall BTAC release\nOne of the oldest commercially available ryes",
  "Thomas H. Handy Sazerac Rye": "Buffalo Trace · ~130+ proof (cask strength)\nAnnual fall BTAC release · Straight rye\nUnfiltered; named for a historic New Orleans saloon owner",
  "Old Rip Van Winkle 10 Year": "Buffalo Trace · 107 proof · 10 year\nWheated bourbon · Entry to the Van Winkle family\nBottled-in-bond style",
  "Van Winkle Special Reserve 12 Year": "Buffalo Trace · 90.4 proof · 12 year\nWheated bourbon · Known as 'Lot B'\nSofter and more approachable than older expressions",
  "Van Winkle Family Reserve Rye 13 Year": "Buffalo Trace · 95.6 proof · 13 year rye\nOnly rye in the Van Winkle lineup\nAmong the rarest annual releases",
  "Pappy Van Winkle 15 Year": "Buffalo Trace · 107 proof · 15 year\nWheated bourbon · Most accessible Pappy age\nProduced in extremely limited quantities",
  "Pappy Van Winkle 20 Year": "Buffalo Trace · 90.4 proof · 20 year\nWheated bourbon · Extended aging complexity\nOne of the most sought-after bourbons in the world",
  "Pappy Van Winkle 23 Year": "Buffalo Trace · 95.6 proof · 23 year\nWheated bourbon · Rarest Pappy expression\nAmong the most coveted whiskeys globally",
  "Weller Special Reserve": "Buffalo Trace · 90 proof\nWheated bourbon (same mash bill as Pappy)\nEntry point to the Weller lineup",
  "Weller Antique 107": "Buffalo Trace · 107 proof\nWheated bourbon · Higher-proof expression\nSame mash bill as Pappy, bolder character",
  "Weller 12 Year": "Buffalo Trace · 90 proof · 12 year\nWheated bourbon · Most sought in the core line\nAge-stated; hardest to find of standard Weller",
  "Weller Full Proof": "Buffalo Trace · 114 proof\nWheated bourbon · Released at barrel entry proof\nIntroduced 2019; Weller at its most robust",
  "Weller C.Y.P.B.": "Buffalo Trace · 95 proof\nWheated bourbon · 'Craft Your Perfect Bourbon'\nAnnual limited release, fan-blended recipe",
  "Michter's 10 Year Bourbon": "Michter's Distillery, Louisville · 94.4 proof · 10 year\nSmall batch · Released when ready, not on schedule\nOne of the most anticipated annual releases",
  "Old Forester Birthday Bourbon": "Brown-Forman, Louisville · Proof varies by year\nVintage-dated · Single day's production\nReleased annually on Sept 2 (founder's birthday)",
  "Four Roses Limited Edition Small Batch": "Four Roses, Lawrenceburg KY · Proof varies\nBlend of multiple recipes and vintages\nConsistently rated among the year's best releases",
  "Old Fitzgerald Bottled-in-Bond": "Heaven Hill, Louisville · 100 proof · Bottled-in-bond\nWheated bourbon · Age statement varies (8–17 yr)\nReleased spring & fall in collectible decanters",
  "Russell's Reserve 13 Year": "Wild Turkey, Lawrenceburg KY · 114.8 proof\n13 year · Single barrel · Cask strength\nHand-selected by master distiller Eddie Russell",
  "Stagg": "Buffalo Trace · ~130 proof (cask strength)\nNo age statement · Formerly 'Stagg Jr.'\nYounger sibling of BTAC George T. Stagg",
  "Still Austin Tanager Cigar Blend": "Still Austin Whiskey Co., Austin TX\nRye-forward mash bill · Proof varies\nCollaboration with premium cigar brand; rare and limited",
  "E.H. Taylor Barrel Proof": "Buffalo Trace · ~130+ proof (cask strength)\nAnnual limited release · Barrel proof variation of the Taylor lineup\nAmong the hardest BT allocated bottles to find",
  "Parker's Heritage Collection": "Heaven Hill, Louisville · 100+ proof\nAnnual limited release · Recipe varies each year\nPast editions include single barrel, wheat, and cask strength",
  "Jack Daniel's 10 Year": "Jack Daniel's, Lynchburg TN · 86 proof · 10 year\nTennessee whiskey · Single barrel · Limited release\nAge-stated expression from the world's largest whiskey distillery",
  "Jack Daniel's 12 Year": "Jack Daniel's, Lynchburg TN · 86 proof · 12 year\nTennessee whiskey · Single barrel · Limited release\nRarer age-stated expression; released in small quantities",
  "Jack Daniel's 14 Year": "Jack Daniel's, Lynchburg TN · 86 proof · 14 year\nTennessee whiskey · Single barrel · Limited release\nMost age-stated of the limited JD lineup",
};

const CATEGORIES: { label: string; bottles: string[] }[] = [
  {
    label: "Buffalo Trace Allocated",
    bottles: [
      "Blanton's Single Barrel",
      "Blanton's Straight from the Barrel",
      "Eagle Rare 10",
      "Rock Hill Farms",
      "E.H. Taylor Small Batch",
      "E.H. Taylor Single Barrel",
      "E.H. Taylor Straight Rye",
      "E.H. Taylor Barrel Proof",
    ],
  },
  {
    label: "Buffalo Trace Antique Collection",
    bottles: [
      "George T. Stagg",
      "William Larue Weller",
      "Eagle Rare 17 Year",
      "Sazerac 18 Year Rye",
      "Thomas H. Handy Sazerac Rye",
    ],
  },
  {
    label: "Van Winkle / Pappy",
    bottles: [
      "Old Rip Van Winkle 10 Year",
      "Van Winkle Special Reserve 12 Year",
      "Van Winkle Family Reserve Rye 13 Year",
      "Pappy Van Winkle 15 Year",
      "Pappy Van Winkle 20 Year",
      "Pappy Van Winkle 23 Year",
    ],
  },
  {
    label: "Weller",
    bottles: [
      "Weller Special Reserve",
      "Weller Antique 107",
      "Weller 12 Year",
      "Weller Full Proof",
      "Weller C.Y.P.B.",
      "William Larue Weller",
    ],
  },
  {
    label: "Other Allocated",
    bottles: [
      "Michter's 10 Year Bourbon",
      "Old Forester Birthday Bourbon",
      "Four Roses Limited Edition Small Batch",
      "Old Fitzgerald Bottled-in-Bond",
      "Russell's Reserve 13 Year",
      "Stagg",
      "Still Austin Tanager Cigar Blend",
      "Parker's Heritage Collection",
    ],
  },
  {
    label: "Jack Daniel's Limited",
    bottles: [
      "Jack Daniel's 10 Year",
      "Jack Daniel's 12 Year",
      "Jack Daniel's 14 Year",
    ],
  },
];

function fmt(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short", day: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true,
      timeZone: "America/Chicago",
    });
  } catch {
    return iso;
  }
}

function shortStore(name: string): string {
  if (name.includes("Haskell")) return "Haskell's";
  if (name.includes("Top Ten")) return "Top Ten";
  if (name.includes("Ace")) return "Ace";
  if (name.includes("France")) return "France 44";
  return name;
}

function lastSeenLabel(iso: string): string {
  try {
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
    if (days === 0) return "last seen today";
    if (days === 1) return "last seen yesterday";
    return `last seen ${days}d ago`;
  } catch {
    return "";
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function BourbonPage() {
  const [data, lotteryData] = await Promise.all([getBourbonResults(), getLotteryResults()]);
  const meta = data?._meta as ResultsMeta | undefined;
  const stores: string[] = meta?.stores ?? [];

  const bottles = data
    ? Object.entries(data).filter(([k]) => k !== "_meta") as [string, BottleEntry][]
    : [];

  // Collect per-bottle finds: { name, stores: string[] }
  const finds = bottles
    .map(([name, entry]) => ({
      name,
      retail: entry.retail,
      secondary: entry.secondary,
      inStockAt: Object.entries(entry.stores)
        .filter(([, s]) => s.in_stock)
        .map(([store]) => store),
    }))
    .filter((f) => f.inStockAt.length > 0);

  const inStockCount = finds.length;

  const card: React.CSSProperties = {
    background: "white",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "1.5rem",
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  };

  const label: React.CSSProperties = {
    color: "#6b7280",
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.12em",
    marginBottom: "1.25rem",
  };

  return (
    <>
    <style>{`
      .br-tip {
        position: relative;
        cursor: default;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .br-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 14px;
        height: 14px;
        background: #d1d5db;
        color: white;
        border-radius: 50%;
        font-size: 9px;
        font-weight: 700;
        font-style: normal;
        line-height: 1;
        flex-shrink: 0;
        transition: background 0.1s;
        user-select: none;
      }
      .br-tip:hover .br-icon { background: #6b7280; }
      .br-tip::after {
        content: attr(data-tip);
        position: absolute;
        left: calc(100% + 12px);
        top: 50%;
        transform: translateY(-50%);
        background: #111827;
        color: #e5e7eb;
        padding: 0.75rem 1rem;
        border-radius: 10px;
        font-size: 0.78rem;
        font-weight: 400;
        white-space: pre-line;
        width: 250px;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.15s ease;
        z-index: 100;
        line-height: 1.65;
        letter-spacing: 0.01em;
        box-shadow: 0 6px 20px rgba(0,0,0,0.35);
      }
      .br-tip:hover::after { opacity: 1; }

      /* Sticky first column in tables */
      .br-sticky {
        position: sticky;
        left: 0;
        z-index: 2;
        background: white;
      }
      .br-sticky-alt { background: #f9fafb; }

      .br-desktop-only { display: block; }
      .br-mobile-only { display: none; }
      @media (max-width: 640px) {
        .br-page { padding: 1rem !important; }
        .br-stat-grid { grid-template-columns: 1fr !important; }
        .br-card { padding: 1rem !important; border-radius: 12px !important; }
        .br-tip::after { display: none; }
        .br-icon { display: none; }
        .br-desktop-only { display: none; }
        .br-mobile-only { display: block; }
      }
    `}</style>
    <div className="br-page" style={{
      minHeight: "100vh",
      background: "#f3f4f6",
      padding: "2.5rem",
      fontFamily: "var(--font-sans), -apple-system, BlinkMacSystemFont, sans-serif",
      WebkitFontSmoothing: "antialiased",
    }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#111827", marginBottom: "0.25rem" }}>
            🥃 Bourbon Radar
          </h1>
          <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>
            Twin Cities allocated whiskey tracker · updated daily
          </p>
        </div>

        {/* Stat cards */}
        <div className="br-stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
          <div style={card}>
            <div style={label}>Bottles Tracked</div>
            <div style={{ fontSize: "2.5rem", fontWeight: 200, color: "#111827" }}>{bottles.length}</div>
          </div>
          <div style={card}>
            <div style={label}>Stores Monitored</div>
            <div style={{ fontSize: "2.5rem", fontWeight: 200, color: "#111827" }}>{stores.length}</div>
          </div>
          <div style={{ ...card, background: inStockCount > 0 ? "#f0fdf4" : "white", borderColor: inStockCount > 0 ? "#bbf7d0" : "#e5e7eb" }}>
            <div style={{ ...label, color: inStockCount > 0 ? "#166534" : "#6b7280" }}>Bottles Found</div>
            <div style={{ fontSize: "2.5rem", fontWeight: 200, color: inStockCount > 0 ? "#166534" : "#111827" }}>{inStockCount}</div>
            <div style={{ color: inStockCount > 0 ? "#16a34a" : "#9ca3af", fontSize: "0.72rem", marginTop: "0.25rem" }}>
              unique bottles in stock today
            </div>
          </div>
        </div>

        {/* Last updated */}
        {meta?.last_updated && (
          <p style={{ color: "#9ca3af", fontSize: "0.75rem", marginBottom: "1.5rem" }}>
            Last checked: {fmt(meta.last_updated)}
          </p>
        )}

        {/* Today's Finds */}
        {data && finds.length > 0 && (
          <div style={{
            background: "#f0fdf4",
            border: "1px solid #bbf7d0",
            borderRadius: "12px",
            padding: "1rem 1.25rem",
            marginBottom: "1.5rem",
          }}>
            <div style={{ color: "#166534", fontWeight: 700, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "0.75rem" }}>
              🥃 In Stock Today
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {finds.map((f) => (
                <div key={f.name} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span style={{ fontWeight: 600, color: "#111827", fontSize: "0.9rem" }}>{f.name}</span>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    {f.inStockAt.map((store) => (
                      <span key={store} style={{
                        background: "#dcfce7",
                        color: "#166534",
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        padding: "0.15rem 0.5rem",
                        borderRadius: "9999px",
                      }}>
                        {store}
                      </span>
                    ))}
                  </div>
                  {f.retail && (
                    <span style={{ color: "#9ca3af", fontSize: "0.75rem", marginLeft: "auto" }}>retail ${f.retail}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No data state */}
        {!data && (
          <div style={card}>
            <p style={{ color: "#9ca3af" }}>No results yet. The Pi checker hasn&apos;t run or hasn&apos;t pushed results to GitHub.</p>
          </div>
        )}

        {/* Raffles & Events */}
        {(() => {
          const events = lotteryData?.active.filter(e => e.date || e.datetime) ?? [];
          return (
            <div className="br-card" style={{ ...card, marginBottom: "1.5rem" }}>
              <div style={label}>Raffles &amp; Events</div>
              {events.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {events.map((item, i) => (
                    <div key={i} style={{
                      padding: "0.875rem 1rem",
                      background: "#fefce8",
                      border: "1px solid #fde68a",
                      borderRadius: "10px",
                    }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.25rem" }}>
                        <span style={{ fontWeight: 700, color: "#111827", fontSize: "0.9rem" }}>{item.store}</span>
                        {(item.date || item.datetime) && (
                          <span style={{ color: "#92400e", fontSize: "0.78rem", fontWeight: 600 }}>
                            {item.date || item.datetime}
                          </span>
                        )}
                        <span style={{
                          background: "#fef3c7",
                          color: "#92400e",
                          fontSize: "0.63rem",
                          fontWeight: 700,
                          padding: "0.1rem 0.4rem",
                          borderRadius: "9999px",
                          textTransform: "uppercase" as const,
                          letterSpacing: "0.08em",
                        }}>{item.type}</span>
                      </div>
                      <div style={{ color: "#57534e", fontSize: "0.82rem" }}>{item.note}</div>
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          style={{ color: "#b45309", fontSize: "0.72rem", textDecoration: "none", marginTop: "0.25rem", display: "inline-block" }}>
                          More info →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ color: "#9ca3af", fontSize: "0.82rem" }}>
                  No upcoming events right now.
                  <div style={{ marginTop: "0.35rem", fontSize: "0.72rem", color: "#d1d5db" }}>
                    Monitoring Haskell&apos;s and Surdyk&apos;s for raffle and lottery announcements.
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Results grid per category */}
        {data && stores.length > 0 && CATEGORIES.map((cat) => {
          const catBottles = cat.bottles
            .filter((b) => data[b])
            .sort((a, b) => {
              const aIn = stores.some(s => (data[a] as BottleEntry).stores[s]?.in_stock);
              const bIn = stores.some(s => (data[b] as BottleEntry).stores[s]?.in_stock);
              return Number(bIn) - Number(aIn);
            });
          if (catBottles.length === 0) return null;

          return (
            <div key={cat.label} className="br-card" style={{ ...card, marginBottom: "1.5rem" }}>
              <div style={label}>{cat.label}</div>

              {/* Desktop table */}
              <div className="br-desktop-only" style={{ overflowX: "auto", overflowY: "visible" }}>
                <table style={{ width: "100%", minWidth: "520px", borderCollapse: "collapse", fontSize: "0.875rem", tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: "180px" }} />
                    <col style={{ width: "90px" }} />
                    <col style={{ width: "110px" }} />
                    {stores.map((store) => <col key={store} style={{ width: "120px" }} />)}
                  </colgroup>
                  <thead>
                    <tr>
                      <th className="br-sticky" style={{ textAlign: "left", padding: "0.5rem 0.75rem 0.5rem 0", color: "#9ca3af", fontWeight: 600, fontSize: "0.75rem" }}>
                        Bottle
                      </th>
                      <th style={{ textAlign: "right", padding: "0.5rem 1rem 0.5rem 0", color: "#9ca3af", fontWeight: 600, fontSize: "0.75rem" }}>
                        Retail
                      </th>
                      <th style={{ textAlign: "right", padding: "0.5rem 1rem 0.5rem 0", color: "#9ca3af", fontWeight: 600, fontSize: "0.75rem" }}>
                        Secondary
                      </th>
                      {stores.map((store) => (
                        <th key={store} style={{ textAlign: "center", padding: "0.5rem 0.75rem", color: "#9ca3af", fontWeight: 600, fontSize: "0.75rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {store}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {catBottles.map((bottleName, i) => {
                      const entry = data[bottleName] as BottleEntry;
                      const rowBg = i % 2 === 0 ? "transparent" : "#f9fafb";
                      return (
                        <tr key={bottleName} style={{ background: rowBg }}>
                          <td className={`br-sticky${i % 2 !== 0 ? " br-sticky-alt" : ""}`} style={{ padding: "0.6rem 0.75rem 0.6rem 0", color: "#111827", fontWeight: 500 }}>
                            {BOTTLE_INFO[bottleName] ? (
                              <span className="br-tip" data-tip={BOTTLE_INFO[bottleName]}>
                                {bottleName}
                                <span className="br-icon">i</span>
                              </span>
                            ) : bottleName}
                          </td>
                          <td style={{ padding: "0.6rem 1rem 0.6rem 0", textAlign: "right", color: "#6b7280" }}>
                            {entry.retail ? `$${entry.retail}` : "—"}
                          </td>
                          <td style={{ padding: "0.6rem 1rem 0.6rem 0", textAlign: "right", color: "#6b7280" }}>
                            {entry.secondary ? `~$${entry.secondary}` : "—"}
                          </td>
                          {stores.map((store) => {
                            const result = entry.stores[store];
                            if (!result) {
                              return (
                                <td key={store} style={{ padding: "0.6rem 0.75rem", textAlign: "center" }}>
                                  <span style={{ color: "#d1d5db", fontSize: "0.75rem" }}>—</span>
                                </td>
                              );
                            }
                            return (
                              <td key={store} style={{ padding: "0.6rem 0.75rem", textAlign: "center" }}>
                                {result.in_stock ? (
                                  <span style={{
                                    display: "inline-block",
                                    background: "#dcfce7",
                                    color: "#166534",
                                    borderRadius: "9999px",
                                    padding: "0.15rem 0.6rem",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                  }}>
                                    In Stock
                                  </span>
                                ) : (
                                  <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.1rem" }}>
                                    <span style={{ color: "#d1d5db", fontSize: "0.8rem" }}>✗</span>
                                    {result.last_in_stock && (
                                      <span style={{ color: "#d1d5db", fontSize: "0.6rem", whiteSpace: "nowrap" }}>
                                        {lastSeenLabel(result.last_in_stock)}
                                      </span>
                                    )}
                                  </span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="br-mobile-only">
                {catBottles.map((bottleName, i) => {
                  const entry = data[bottleName] as BottleEntry;
                  const anyInStock = stores.some(s => entry.stores[s]?.in_stock);
                  return (
                    <div key={bottleName} style={{
                      padding: "0.75rem 0",
                      borderBottom: i < catBottles.length - 1 ? "1px solid #f3f4f6" : "none",
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.3rem" }}>
                        <div>
                          <span style={{ fontWeight: 600, color: anyInStock ? "#111827" : "#6b7280", fontSize: "0.875rem" }}>
                            {bottleName}
                          </span>
                          {BOTTLE_INFO[bottleName] && (
                            <div style={{ color: "#9ca3af", fontSize: "0.72rem", marginTop: "0.1rem" }}>
                              {BOTTLE_INFO[bottleName].split("\n")[0]}
                            </div>
                          )}
                        </div>
                        {entry.retail && (
                          <span style={{ color: "#9ca3af", fontSize: "0.72rem", flexShrink: 0, marginLeft: "0.75rem", marginTop: "0.1rem" }}>
                            ${entry.retail} retail
                          </span>
                        )}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
                        {stores.map((store) => {
                          const inStock = entry.stores[store]?.in_stock;
                          return (
                            <span key={store} style={{
                              fontSize: "0.7rem",
                              fontWeight: 600,
                              padding: "0.2rem 0.5rem",
                              borderRadius: "9999px",
                              background: inStock ? "#dcfce7" : "#f3f4f6",
                              color: inStock ? "#166534" : "#9ca3af",
                            }}>
                              {shortStore(store)}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Footer */}
        <p style={{ color: "#d1d5db", fontSize: "0.7rem", textAlign: "center", marginTop: "2rem" }}>
          Checks Haskell&apos;s Minnetonka · Top Ten Liquors · Ace Spirits · France 44 · Run daily at 9 AM CT
        </p>
      </div>
    </div>
    </>
  );
}
