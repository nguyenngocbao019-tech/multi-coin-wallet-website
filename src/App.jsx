import React, { useState } from "react";

const INITIAL_ASSETS = [
  { id: "sda", symbol: "SDA", name: "Sidra", balance: "12,785.0591", usd: "$92,804.74", verified: true },
  { id: "tkwf", symbol: "TKWF", name: "Token Workforce", balance: "50,972.963", usd: "$23,804.33", verified: true },
  { id: "sdb", symbol: "SDB", name: "Sidra Digital Bank", balance: "18,420.000", usd: "$218,372.23", verified: true },
  { id: "zero", symbol: "ZERO", name: "Zero Asset", balance: "0.0000", usd: "$0.00", verified: false },
];

export default function App() {
  const [connected, setConnected] = useState(false);
  const [showBalances, setShowBalances] = useState(true);
  const [hideZero, setHideZero] = useState(false);
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleAssets = INITIAL_ASSETS.filter((asset) => {
    const matchesSearch =
      asset.symbol.toLowerCase().includes(search.toLowerCase()) ||
      asset.name.toLowerCase().includes(search.toLowerCase());
    const numericBalance = parseFloat(asset.balance.replace(/,/g, "")) || 0;
    const matchesZero = !hideZero || numericBalance > 0;
    return matchesSearch && matchesZero;
  });

  return (
    <div className="app-shell">
      {/* Hàng trên cùng giữ nguyên 2 bên */}
      <header className="top-header">
        <div className="brand-block">
          <div className="brand-badge">S</div>
          <div>
            <div className="brand-title">SIDRACHAIN</div>
            <div className="brand-sub">ECOSYSTEM</div>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`wallet-pill ${connected ? "connected" : ""}`}
            onClick={() => setConnected((prev) => !prev)}
          >
            <span className="status-dot" />
            <span>{connected ? "Connected" : "Connect"}</span>
          </button>

          <button
            type="button"
            className="menu-btn"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ≡
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="top-menu-bar">
          <button type="button" onClick={() => setMenuOpen(false)}>Wallet</button>
          <button type="button" onClick={() => setMenuOpen(false)}>Swap</button>
          <button type="button" onClick={() => setMenuOpen(false)}>P2P</button>
          <button type="button" onClick={() => setMenuOpen(false)}>Explorer</button>
        </nav>
      )}

      {/* Khối ví & số dư */}
      <main className="wallet-main">
        <section className="wallet-card">
          <div className="wallet-header-row">
            <div>
              <h1 className="wallet-title">Wallet</h1>
              <p className="wallet-status-text">
                {connected ? "Wallet connected" : "Wallet disconnected"}
              </p>
            </div>

            <button
              type="button"
              className="privacy-toggle-btn"
              onClick={() => setShowBalances((prev) => !prev)}
            >
              {showBalances ? "Hide balances" : "View balances"}
            </button>
          </div>

          <div className="sub-actions-row">
            <button
              type="button"
              onClick={() => setShowBalances((prev) => !prev)}
            >
              {showBalances ? "Hide balances" : "View balances"}
            </button>
            <button type="button">Receive</button>
            <button type="button">Send</button>
          </div>
        </section>

        <section className="assets-section">
          <div className="assets-toolbar">
            <div className="assets-count">Assets {visibleAssets.length}</div>
            <div className="filter-controls">
              <button
                type="button"
                className={hideZero ? "active" : ""}
                onClick={() => setHideZero((prev) => !prev)}
              >
                Hide zero
              </button>
              <input
                type="text"
                className="search-input"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="assets-list">
            {visibleAssets.map((asset) => (
              <div key={asset.id} className="asset-row">
                <div className="asset-left">
                  <div className="asset-avatar">{asset.symbol[0]}</div>
                  <div>
                    <div className="asset-symbol">
                      {asset.symbol} {asset.verified ? "✓" : ""}
                    </div>
                    <div className="asset-name">{asset.name}</div>
                  </div>
                </div>

                <div className="asset-right">
                  <div className="asset-balance">
                    {showBalances ? asset.balance : "••••"}
                  </div>
                  <div className="asset-usd">
                    {showBalances ? asset.usd : "••••"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
