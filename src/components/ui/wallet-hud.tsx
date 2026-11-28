"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { Copy, Droplets, LogOut, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { SolanaMark } from "@/components/ui/solana-mark";
import { SOLANA_FAUCET_URL, solscanAddressUrl, truncateAddress } from "@/lib/solana";
import { cn } from "@/lib/cn";

export function WalletHud({ className }: { className?: string }) {
  const { state, dispatch } = useApp();
  const setWalletOptionsOpen = (open: boolean) => dispatch({ type: "SET_WALLET_MODAL", payload: open });
  const { publicKey, connected, disconnect } = useWallet();
  const { connection } = useConnection();
  const { setVisible } = useWalletModal();
  const [walletBalance, setWalletBalance] = useState<{ address: string; sol: number | null }>();
  const address = publicKey?.toBase58();
  const balance = walletBalance?.address === address ? walletBalance?.sol ?? null : null;

  useEffect(() => {
    if (!publicKey || !address) return;
    let current = true;
    function refreshBalance() {
      if (!publicKey || !address) return;
      void connection.getBalance(publicKey, "confirmed").then(
        (lamports) => { if (current) setWalletBalance({ address, sol: lamports / LAMPORTS_PER_SOL }); },
        () => { if (current) setWalletBalance({ address, sol: null }); }
      );
    }
    refreshBalance();
    const id = setInterval(refreshBalance, 20_000);
    return () => { current = false; clearInterval(id); };
  }, [address, connection, publicKey]);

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
      <>
        <Button variant="secondary" size="sm" onClick={() => setWalletOptionsOpen(true)} className={cn("border-sol/20", className)}>
          <Wallet className="h-3.5 w-3.5 text-sol" />
          {state.demoWalletConnected ? <span className="mono-num">{state.user.solBalance.toFixed(2)} SOL</span> : <><span className="hidden sm:inline">Cüzdan Bağla</span><span className="sm:hidden">Bağlan</span></>}
        </Button>
        <Modal open={state.walletModalOpen} onClose={() => setWalletOptionsOpen(false)} ariaLabel="Cüzdan seçenekleri" className="max-w-sm">
          <div className="space-y-3 p-5">
            <h2 className="mb-4 text-lg font-semibold">Cüzdan bağla</h2>
            <Button variant="secondary" className="w-full" onClick={() => { setWalletOptionsOpen(false); setVisible(true); }}>
              Phantom / Solflare
            </Button>
            {state.demoWalletConnected ? (
              <>
                <Button className="w-full" onClick={() => { dispatch({ type: "DEMO_AIRDROP" }); toast.success("Demo bakiyesine 1 SOL eklendi."); }}>
                  <Droplets className="h-4 w-4" /> 1 SOL Demo Airdrop
                </Button>
                <Button variant="secondary" className="w-full" onClick={() => { dispatch({ type: "SET_DEMO_WALLET", payload: false }); setWalletOptionsOpen(false); }}>
                  Demo cüzdanı ayır
                </Button>
              </>
            ) : (
              <Button className="w-full" onClick={() => { dispatch({ type: "SET_DEMO_WALLET", payload: true }); setWalletOptionsOpen(false); }}>
                Demo Cüzdan Bağla ({state.user.solBalance.toFixed(2)} SOL)
              </Button>
            )}
          </div>
        </Modal>
      </>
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
      <a href={SOLANA_FAUCET_URL} target="_blank" rel="noreferrer" onClick={() => void handleCopy()}
        title="1 Devnet SOL airdrop · Adresi kopyala ve faucet aç"
        aria-label="1 Devnet SOL Airdrop iste"
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-300 transition-colors hover:bg-white/[0.08] hover:text-sol"
      >
        <Droplets className={cn("h-3.5 w-3.5", balance === 0 && "text-sol")} />
      </a>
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
