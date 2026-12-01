import React, { useState } from "react";
import { ethers } from "ethers";

const NETWORKS = {
  ETH: {
    name: "Ethereum Mainnet",
    symbol: "ETH",
    chainId: "0x1",
    rpc: import.meta.env.VITE_ETH_RPC_URL || "https://eth.llamarpc.com",
    usdtContract: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
  },
  SDA: {
    name: "Sidra Chain",
    symbol: "SDA",
    chainId: "0x178b3",
    rpc: import.meta.env.VITE_SIDRA_RPC_URL || "https://node.sidrachain.com",
    usdtContract: "",
  },
};

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

export default function App() {
  const [coin, setCoin] = useState("ETH");
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("--");
  const [usdtBalance, setUsdtBalance] = useState("--");
  const [status, setStatus] = useState("Chưa kết nối ví");

  const [toAddr, setToAddr] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [txHash, setTxHash] = useState("");

  const [btcAddress, setBtcAddress] = useState("");
  const [btcBalance, setBtcBalance] = useState("--");

  async function refreshBalances(provider, acc, selectedCoin) {
    const net = NETWORKS[selectedCoin];
    const balWei = await provider.getBalance(acc);
    setBalance(Number(ethers.formatEther(balWei)).toFixed(4));

    if (net.usdtContract) {
      try {
        const contract = new ethers.Contract(net.usdtContract, ERC20_ABI, provider);
        const [rawBal, dec] = await Promise.all([
          contract.balanceOf(acc),
          contract.decimals(),
        ]);
        const formatted = Number(ethers.formatUnits(rawBal, dec)).toFixed(2);
        setUsdtBalance(`${formatted} USDT`);
      } catch {
        setUsdtBalance("Lỗi đọc USDT");
      }
    } else {
      setUsdtBalance("Chưa cấu hình contract");
    }
  }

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

      const activeProvider = new ethers.BrowserProvider(window.ethereum);
      await refreshBalances(activeProvider, acc, coin);
      setStatus(`Đã kết nối (${net.symbol})`);
    } catch (err) {
      setStatus(err.message || "Lỗi kết nối ví");
    }
  }

  async function sendNativeCoin() {
    try {
      if (!window.ethereum || !address) {
        setStatus("Cần kết nối ví trước khi gửi");
        return;
      }
      if (!ethers.isAddress(toAddr.trim())) {
        setStatus("Địa chỉ người nhận không hợp lệ");
        return;
      }
      if (!sendAmount || Number(sendAmount) <= 0) {
        setStatus("Số lượng gửi phải lớn hơn 0");
        return;
      }

      setStatus("Đang chờ xác nhận giao dịch trên ví...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: toAddr.trim(),
        value: ethers.parseEther(sendAmount.trim()),
      });
      setTxHash(tx.hash);
      setStatus("Đã gửi giao dịch, đang chờ xác nhận...");
      await tx.wait();
      setStatus(`Giao dịch ${NETWORKS[coin].symbol} thành công`);
      await refreshBalances(provider, address, coin);
    } catch (err) {
      setStatus(err.shortMessage || err.message || "Lỗi gửi giao dịch");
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
          <span className="badge">{NETWORKS[coin].symbol}: {balance}</span>
          <span className="badge">USDT: {usdtBalance}</span>
        </div>

        <p className="mono" style={{ marginTop: 10 }}>
          Địa chỉ ví: {address || "Chưa có"}
        </p>
      </div>

      <div className="card">
        <h3>Gửi {NETWORKS[coin].symbol}</h3>
        <label style={{ display: "block", marginTop: 8 }}>Địa chỉ người nhận</label>
        <input
          type="text"
          placeholder="0x..."
          value={toAddr}
          onChange={(e) => setToAddr(e.target.value)}
        />

        <label style={{ display: "block", marginTop: 10 }}>Số lượng ({NETWORKS[coin].symbol})</label>
        <input
          type="text"
          placeholder="0.01"
          value={sendAmount}
          onChange={(e) => setSendAmount(e.target.value)}
        />

        <div className="row" style={{ marginTop: 12 }}>
          <button onClick={sendNativeCoin}>Gửi {NETWORKS[coin].symbol}</button>
        </div>

        {txHash && (
          <p className="mono" style={{ marginTop: 10 }}>
            Tx Hash: {txHash}
          </p>
        )}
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
