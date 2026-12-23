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
    <div style={{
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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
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
            <div style={{ ...card, marginBottom: "1.5rem" }}>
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
                    Monitoring r/mncraftbeer for raffle and lottery announcements.
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Results grid per category */}
        {data && stores.length > 0 && CATEGORIES.map((cat) => {
          const catBottles = cat.bottles.filter((b) => data[b]);
          if (catBottles.length === 0) return null;

          return (
            <div key={cat.label} style={{ ...card, marginBottom: "1.5rem" }}>
              <div style={label}>{cat.label}</div>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem", tableLayout: "fixed" }}>
                  <colgroup>
                    <col style={{ width: "auto" }} />
                    <col style={{ width: "90px" }} />
                    <col style={{ width: "110px" }} />
                    {stores.map((store) => <col key={store} style={{ width: "130px" }} />)}
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: "0.5rem 0.75rem 0.5rem 0", color: "#9ca3af", fontWeight: 600, fontSize: "0.75rem" }}>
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
                          <td style={{ padding: "0.6rem 0.75rem 0.6rem 0", color: "#111827", fontWeight: 500 }}>
                            {bottleName}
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
            </div>
          );
        })}

        {/* Footer */}
        <p style={{ color: "#d1d5db", fontSize: "0.7rem", textAlign: "center", marginTop: "2rem" }}>
          Checks Haskell&apos;s Minnetonka · Top Ten Liquors · Ace Spirits · France 44 · Run daily at 9 AM CT
        </p>
      </div>
    </div>
  );
}
