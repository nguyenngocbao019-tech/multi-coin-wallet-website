import React, { useState } from "react";
import { ethers } from "ethers";

const NETWORKS = {
  ETH: {
    name: "Ethereum Mainnet",
    symbol: "ETH",
    chainId: "0x1",
    rpc: import.meta.env.VITE_ETH_RPC_URL || "https://eth.llamarpc.com",
    explorer: "https://etherscan.io/address/",
  },
  SDA: {
    name: "Sidra Chain",
    symbol: "SDA",
    chainId: "0x178b3",
    rpc: import.meta.env.VITE_SIDRA_RPC_URL || "https://node.sidrachain.com",
    explorer: "https://ledger.sidrachain.com/address/",
  },
};

export default function App() {
  const [coin, setCoin] = useState("ETH");
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("--");
  const [status, setStatus] = useState("Chưa kết nối ví");
  const [btcAddress, setBtcAddress] = useState("");
  const [btcBalance, setBtcBalance] = useState("--");
  const [usdtAddress, setUsdtAddress] = useState("");

  async function connectEvmWallet() {
    try {
      if (!window.ethereum) {
        setStatus("Hãy mở trong ví có hỗ trợ injected provider (MetaMask / Bitget / ví DApp)");
        return;
      }
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const acc = accounts[0];
      setAddress(acc);

      const net = NETWORKS[coin];
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: net.chainId }],
        });
      } catch (switchErr) {
        if (switchErr.code === 4902 && coin === "SDA") {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: net.chainId,
                chainName: net.name,
                nativeCurrency: { name: "Sidra", symbol: "SDA", decimals: 18 },
                rpcUrls: [net.rpc],
              },
            ],
          });
        }
      }

      const balWei = await provider.getBalance(acc);
      setBalance(Number(ethers.formatEther(balWei)).toFixed(4));
      setStatus(`Đã kết nối (${net.symbol})`);
    } catch (err) {
      setStatus(err.message || "Lỗi kết nối ví");
    }
  }

  async function checkBtcBalance() {
    const cleanAddr = btcAddress.trim();
    if (!cleanAddr) return;
    try {
      setBtcBalance("Đang tải...");
      const baseUrl = import.meta.env.VITE_BTC_API_URL || "https://blockstream.info/api";
      const res = await fetch(`${baseUrl}/address/${cleanAddr}`);
      const data = await res.json();
      const funded = data.chain_stats?.funded_txo_sum || 0;
      const spent = data.chain_stats?.spent_txo_sum || 0;
      const satoshi = funded - spent;
      setBtcBalance((satoshi / 1e8).toFixed(6));
    } catch {
      setBtcBalance("Lỗi tra cứu BTC");
    }
  }

  return (
    <div className="app">
      <div className="card">
        <div className="row">
          <h2>Multi-Coin Wallet</h2>
          <span className="badge">SDA · BTC · ETH · USDT</span>
        </div>
        <p className="mono" style={{ marginTop: 8 }}>{status}</p>
      </div>

      <div className="card">
        <h3>Ví EVM ({coin} / USDT)</h3>
        <label style={{ display: "block", marginTop: 10 }}>Chọn mạng</label>
        <select value={coin} onChange={(e) => setCoin(e.target.value)}>
          <option value="ETH">Ethereum (ETH)</option>
          <option value="SDA">Sidra Chain (SDA)</option>
        </select>

        <div className="row" style={{ marginTop: 12 }}>
          <button onClick={connectEvmWallet}>Kết nối ví</button>
          <span className="badge">Số dư {NETWORKS[coin].symbol}: {balance}</span>
        </div>

        <p className="mono" style={{ marginTop: 10 }}>
          Địa chỉ ví: {address || "Chưa có"}
        </p>

        <label style={{ display: "block", marginTop: 12 }}>Địa chỉ nhận USDT (ERC-20 / EVM)</label>
        <input
          type="text"
          placeholder="Dán địa chỉ 0x... để lưu/kiểm tra USDT"
          value={usdtAddress || address}
          onChange={(e) => setUsdtAddress(e.target.value)}
        />
      </div>

      <div className="card">
        <h3>Tra cứu số dư Bitcoin (BTC)</h3>
        <input
          type="text"
          placeholder="Nhập địa chỉ BTC (bc1... hoặc 1... hoặc 3...)"
          value={btcAddress}
          onChange={(e) => setBtcAddress(e.target.value)}
        />
        <div className="row" style={{ marginTop: 12 }}>
          <button className="secondary" onClick={checkBtcBalance}>Kiểm tra BTC</button>
          <span className="badge">Số dư BTC: {btcBalance}</span>
        </div>
      </div>
    </div>
  );
}
