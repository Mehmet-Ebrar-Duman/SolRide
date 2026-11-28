"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { Copy, Droplets, LogOut, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SolanaMark } from "@/components/ui/solana-mark";
import { solscanAddressUrl, truncateAddress } from "@/lib/solana";
import { cn } from "@/lib/cn";

export function WalletHud({ className }: { className?: string }) {
  const { publicKey, connected, disconnect } = useWallet();
  const { connection } = useConnection();
  const { setVisible } = useWalletModal();
  const [balance, setBalance] = useState<number | null>(null);
  const [airdropLoading, setAirdropLoading] = useState(false);

  const refreshBalance = useCallback(async () => {
    if (!publicKey) {
      setBalance(null);
      return;
    }
    try {
      const lamports = await connection.getBalance(publicKey, "confirmed");
      setBalance(lamports / LAMPORTS_PER_SOL);
    } catch {
      setBalance(null);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    void refreshBalance();
    if (!publicKey) return;
    const id = setInterval(() => void refreshBalance(), 20_000);
    return () => clearInterval(id);
  }, [publicKey, refreshBalance]);

  async function handleAirdrop() {
    if (!publicKey) return;
    setAirdropLoading(true);
    try {
      const signature = await connection.requestAirdrop(
        publicKey,
        LAMPORTS_PER_SOL
      );
      await connection.confirmTransaction(signature, "confirmed");
      toast.success("1 Devnet SOL cüzdanına gönderildi.");
      await refreshBalance();
    } catch {
      toast.error(
        "Devnet airdrop limiti dolu. Demo cüzdan ile devam edebilirsin."
      );
    } finally {
      setAirdropLoading(false);
    }
  }

  async function handleCopy() {
    if (!publicKey) return;
    try {
      await navigator.clipboard.writeText(publicKey.toBase58());
      toast.success("Cüzdan adresi kopyalandı.");
    } catch {
      toast.error("Adres kopyalanamadı.");
    }
  }

  if (!connected || !publicKey) {
    return (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setVisible(true)}
        className={cn(
          "border-sol/20 bg-sol/[0.06] text-white hover:bg-sol/[0.1]",
          className
        )}
      >
        <Wallet className="h-3.5 w-3.5 text-sol" />
        <span className="hidden sm:inline">Cüzdan Bağla</span>
        <span className="sm:hidden">Bağlan</span>
      </Button>
    );
  }

  return (
    <div
      className={cn(
        "flex h-10 items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1",
        className
      )}
    >
      <div className="flex items-center gap-2 pl-2 pr-1">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sol opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-sol" />
        </span>
        <SolanaMark className="hidden h-3.5 w-3.5 text-sol sm:block" />
        <span className="hidden font-mono text-[11px] tabular-nums text-ink-300 lg:block">
          {truncateAddress(publicKey.toBase58())}
        </span>
        <span className="mono-num text-[11px] font-semibold text-white">
          {balance === null ? "…" : balance.toFixed(2)}
          <span className="ml-0.5 text-[9px] font-medium uppercase tracking-wider text-ink-500">
            sol
          </span>
        </span>
      </div>
      <button
        type="button"
        onClick={handleAirdrop}
        disabled={airdropLoading}
        title="1 Devnet SOL Airdrop iste"
        aria-label="1 Devnet SOL Airdrop iste"
        className={cn(
          "grid h-7 w-7 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/[0.08] hover:text-sol disabled:opacity-50",
          balance === 0 && "text-sol"
        )}
      >
        <Droplets
          className={cn("h-3.5 w-3.5", airdropLoading && "animate-pulse")}
        />
      </button>
      <a
        href={solscanAddressUrl(publicKey.toBase58())}
        target="_blank"
        rel="noreferrer"
        title="Solscan'de görüntüle"
        aria-label="Solscan'de görüntüle"
        className="hidden h-7 w-7 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/[0.08] hover:text-white sm:grid"
      >
        <SolanaMark className="h-3.5 w-3.5" />
      </a>
      <button
        type="button"
        onClick={handleCopy}
        title="Adresi kopyala"
        aria-label="Adresi kopyala"
        className="hidden h-7 w-7 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/[0.08] hover:text-white sm:grid"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => void disconnect()}
        title="Cüzdan bağlantısını kes"
        aria-label="Cüzdan bağlantısını kes"
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-red-500/10 hover:text-red-400"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
