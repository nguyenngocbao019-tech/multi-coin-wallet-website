import React, { useState } from "react";

const INITIAL_ASSETS = [
  {
    symbol: "SDA",
    name: "Sidra",
    balance: "12,785.0591",
    usdValue: "$92,804.74",
    rawUsd: 92804.74,
    verified: true,
    badge: "S",
  },
  {
    symbol: "TKWF",
    name: "Token Workforce",
    balance: "50,972.963",
    usdValue: "$23,804.33",
    rawUsd: 23804.33,
    verified: true,
    badge: "T",
  },
  {
    symbol: "SDB",
    name: "Sidra Digital Bank",
    balance: "18,420.000",
    usdValue: "$218,372.23",
    rawUsd: 218372.23,
    verified: true,
    badge: "B",
  },
  {
    symbol: "ZERO",
    name: "Zero Asset",
    balance: "0.0000",
    usdValue: "$0.00",
    rawUsd: 0,
    verified: false,
    badge: "Z",
  },
];

const NAV_ITEMS = [
  { section: "Account", items: [{ id: "account", label: "User Center", icon: "👤" }] },
  {
    section: "Trade",
    items: [
      { id: "swap", label: "Swap", icon: "⇄" },
      { id: "explore", label: "Explore", icon: "◎" },
      { id: "pools", label: "Pools", icon: "💧" },
      { id: "nft", label: "NFT", icon: "🖼" },
      { id: "wallet", label: "Wallet", icon: "👛" },
      { id: "p2p", label: "P2P", icon: "🤝" },
      { id: "explorer", label: "Explorer", icon: "🌐" },
    ],
  },
];

export default function App() {
  const [connected, setConnected] = useState(false);
  const [address] = useState("0x477821...00cb79");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("wallet");
  const [hideZero, setHideZero] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const toggleConnect = () => {
    setConnected((prev) => {
      const next = !prev;
      setNotice(next ? `Connected ${address}` : "Wallet disconnected");
      return next;
    });
  };

  const handleAction = (label) => {
    setActiveTab(label.toLowerCase());
    setNotice(`${label} opened on SidraChain`);
  };

  const filteredAssets = INITIAL_ASSETS.filter((asset) => {
    if (hideZero && asset.rawUsd === 0) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      asset.symbol.toLowerCase().includes(q) ||
      asset.name.toLowerCase().includes(q)
    );
  });

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-block">
          <div className="brand-crest">S</div>
          <div>
            <div className="brand-title">SIDRACHAIN</div>
            <div className="brand-sub">ECOSYSTEM</div>
          </div>
        </div>

        <div className="top-actions">
          <button
            type="button"
            className={connected ? "wallet-pill connected" : "wallet-pill"}
            onClick={toggleConnect}
          >
            <span className="status-dot" />
            <span>{connected ? "0x4778...cb79" : "Connect"}</span>
          </button>

          <button
            type="button"
            className="menu-btn"
            aria-label="Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            ☰
          </button>
        </div>
      </header>

      {notice && <div className="status-banner">{notice}</div>}

      {activeTab === "wallet" ? (
        <main className="main-content">
          <div className="kicker-tag">👛 TRADE · WALLET</div>
          <h1 className="page-heading">Wallet</h1>
          <p className="page-subtitle">
            Balances are read live from the SidraChain node. Nothing is stored or held by us.
          </p>

          {!connected ? (
            <section className="card connect-card">
              <div className="card-icon-badge">👛</div>
              <h2 className="card-title">Connect your wallet</h2>
              <p className="card-desc">
                Balances are read live from the SidraChain node. Nothing is stored or held by us.
              </p>
              <button
                type="button"
                className="primary-cta"
                onClick={toggleConnect}
              >
                👛 Connect Wallet
              </button>
              <div className="sub-actions-row">
                <button type="button" onClick={() => handleAction("View balances")}>
                  👁 View balances
                </button>
                <button type="button" onClick={() => handleAction("Receive")}>
                  ↙ Receive
                </button>
                <button type="button" onClick={() => handleAction("Send")}>
                  ↗ Send
                </button>
              </div>
            </section>
          ) : (
            <section className="card portfolio-card">
              <div className="addr-row">
                <span className="addr-chip">{address} 📋</span>
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={() => setNotice("Portfolio refreshed")}
                >
                  ↻
                </button>
              </div>

              <div className="portfolio-label">TOTAL PORTFOLIO VALUE</div>
              <div className="portfolio-total">$334,981.3</div>
              <div className="portfolio-sda">12,785.0591 SDA</div>

              <div className="quick-grid">
                <button
                  type="button"
                  className="quick-tile"
                  onClick={() => handleAction("Receive")}
                >
                  <span className="tile-icon">↙</span>
                  <span>Receive</span>
                </button>
                <button
                  type="button"
                  className="quick-tile"
                  onClick={() => handleAction("Send")}
                >
                  <span className="tile-icon">↗</span>
                  <span>Send</span>
                </button>
                <button
                  type="button"
                  className="quick-tile"
                  onClick={() => handleAction("Swap")}
                >
                  <span className="tile-icon">⇄</span>
                  <span>Swap</span>
                </button>
                <button
                  type="button"
                  className="quick-tile"
                  onClick={() => handleAction("Explorer")}
                >
                  <span className="tile-icon">↗</span>
                  <span>Explorer</span>
                </button>
              </div>
            </section>
          )}

          <section className="assets-section">
            <div className="assets-toolbar">
              <div className="assets-heading">
                <span>Assets</span>
                <span className="assets-count">{filteredAssets.length}</span>
              </div>

              <div className="filter-controls">
                <button
                  type="button"
                  className={hideZero ? "hide-zero-btn active" : "hide-zero-btn"}
                  onClick={() => setHideZero((prev) => !prev)}
                >
                  Hide zero
                </button>
                <input
                  type="text"
                  className="search-input"
                  placeholder="Q Search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="asset-list">
              {filteredAssets.map((item) => (
                <div key={item.symbol} className="asset-row">
                  <div className="asset-left">
                    <div className="asset-avatar">{item.badge}</div>
                    <div>
                      <div className="asset-symbol">
                        {item.symbol} {item.verified && <span className="verified">✓</span>}
                      </div>
                      <div className="asset-name">{item.name}</div>
                    </div>
                  </div>
                  <div className="asset-right">
                    <div className="asset-bal">{item.balance}</div>
                    <div className="asset-usd">{item.usdValue}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : (
        <main className="main-content">
          <div className="kicker-tag">SIDRACHAIN · MODULE</div>
          <h1 className="page-heading" style={{ textTransform: "capitalize" }}>
            {activeTab}
          </h1>
          <p className="page-subtitle">
            Active view for {activeTab} inside the SidraChain interface.
          </p>
          <button
            type="button"
            className="primary-cta"
            onClick={() => setActiveTab("wallet")}
          >
            Back to Wallet
          </button>
        </main>
      )}

      {menuOpen && (
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div className="brand-block">
                <div className="brand-crest">S</div>
                <span className="drawer-title">SidraChain</span>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setMenuOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className="drawer-wallet-box">
              <span className="status-dot" />
              <span>{connected ? "0x4778...cb79" : "Wallet not connected"}</span>
              <button
                type="button"
                className="mini-connect-btn"
                onClick={toggleConnect}
              >
                {connected ? "Disconnect" : "Connect"}
              </button>
            </div>

            <div className="quick-grid compact-grid">
              <button type="button" className="quick-tile" onClick={() => { handleAction("Swap"); setMenuOpen(false); }}>
                <span>⇄</span>
                <span>Swap</span>
              </button>
              <button type="button" className="quick-tile" onClick={() => { handleAction("P2P"); setMenuOpen(false); }}>
                <span>🤝</span>
                <span>P2P</span>
              </button>
              <button type="button" className="quick-tile" onClick={() => { handleAction("Wallet"); setMenuOpen(false); }}>
                <span>👛</span>
                <span>Wallet</span>
              </button>
              <button type="button" className="quick-tile" onClick={() => { handleAction("Square"); setMenuOpen(false); }}>
                <span>✦</span>
                <span>Square</span>
              </button>
            </div>

            {NAV_ITEMS.map((group) => (
              <div key={group.section} className="nav-group">
                <div className="nav-group-label">{group.section}</div>
                {group.items.map((nav) => (
                  <button
                    key={nav.id}
                    type="button"
                    className={activeTab === nav.id ? "nav-item active" : "nav-item"}
                    onClick={() => {
                      setActiveTab(nav.id);
                      setMenuOpen(false);
                    }}
                  >
                    <span>{nav.icon}</span>
                    <span>{nav.label}</span>
                  </button>
                ))}
              </div>
            ))}

            <div className="drawer-footer">
              <div className="footer-pair">
                <button type="button" onClick={() => { setActiveTab("wallet"); setMenuOpen(false); }}>
                  ← Home
                </button>
                <button type="button" onClick={() => { setActiveTab("account"); setMenuOpen(false); }}>
                  👤 Account
                </button>
              </div>
              <div className="mainnet-pill">
                <span className="live-dot" />
                <span>Sidra Chain Mainnet</span>
                <span className="live-badge">LIVE</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
