/** Layout for the 1200x630 share image. Uses only the CSS subset that next/og supports. */
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function OgCard({ annual, current, optimised }: { annual?: number; current?: number; optimised?: number }) {
  const hasNumbers = annual !== undefined && current !== undefined && optimised !== undefined;
  return (
    <div
      style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
        background: "#0b1220", color: "#ffffff", padding: 64, fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 32, color: "#94a3b8" }}>LLM Cost Optimizer</div>
      {hasNumbers ? (
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 40, color: "#cbd5e1" }}>This team could save</div>
          <div style={{ display: "flex", fontSize: 150, fontWeight: 800, color: "#34d399", lineHeight: 1.05 }}>
            {usd(annual)}
          </div>
          <div style={{ display: "flex", fontSize: 40, color: "#cbd5e1" }}>a year on their LLM bill</div>
        </div>
      ) : (
        <div style={{ display: "flex", fontSize: 72, fontWeight: 800 }}>How much of your LLM bill is avoidable?</div>
      )}
      <div style={{ display: "flex", fontSize: 30, color: "#94a3b8" }}>
        {hasNumbers ? `${usd(current)}/mo now, ${usd(optimised)}/mo optimised. Free estimate in 2 minutes.` : "Free estimate in 2 minutes. No login."}
      </div>
    </div>
  );
}
