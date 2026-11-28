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

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setWalletOptionsOpen(true)}
        aria-label="Cüzdan" title="Cüzdan" className={cn("relative h-10 w-10 rounded-full border-border p-0", className)}>
        <Wallet aria-hidden className="h-4 w-4" />
        {(connected || state.demoWalletConnected) && <span aria-hidden className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-sol" />}
      </Button>
      <Modal open={state.walletModalOpen} onClose={() => setWalletOptionsOpen(false)} ariaLabel="Cüzdan seçenekleri" className="max-w-sm">
        <div className="space-y-3 p-6">
          <h2 className="text-xl font-semibold text-foreground">Cüzdan</h2>
          {connected && publicKey ? (
            <>
              <p className="mono-num text-lg text-foreground">{balance === null ? "…" : balance.toFixed(2)} SOL <span className="text-sm text-ink-400">Devnet</span></p>
              <Button variant="secondary" className="w-full" onClick={handleCopy}><Copy className="h-4 w-4" /> {truncateAddress(publicKey.toBase58())}</Button>
              <a className="flex min-h-10 items-center gap-2 text-sm text-sol" href={SOLANA_FAUCET_URL} target="_blank" rel="noreferrer" onClick={() => void handleCopy()}><Droplets className="h-4 w-4" /> Devnet airdrop</a>
              <a className="flex min-h-10 items-center text-sm text-ink-200" href={solscanAddressUrl(publicKey.toBase58())} target="_blank" rel="noreferrer">Solscan’da görüntüle</a>
              <Button variant="secondary" className="w-full" onClick={() => { void disconnect(); setWalletOptionsOpen(false); }}><LogOut className="h-4 w-4" /> Bağlantıyı kes</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" className="w-full" onClick={() => { setWalletOptionsOpen(false); setVisible(true); }}>Phantom / Solflare</Button>
              {state.demoWalletConnected ? (
                <>
                  <p className="mono-num text-lg text-foreground">{state.user.solBalance.toFixed(2)} SOL <span className="text-sm text-ink-400">Demo</span></p>
                  <Button className="w-full" onClick={() => { dispatch({ type: "DEMO_AIRDROP" }); toast.success("Demo bakiyesine 1 SOL eklendi."); }}>
                    <Droplets className="h-4 w-4" /> 1 SOL Demo Airdrop
                  </Button>
                  <Button variant="secondary" className="w-full" onClick={() => { dispatch({ type: "SET_DEMO_WALLET", payload: false }); setWalletOptionsOpen(false); }}>Demo cüzdanı ayır</Button>
                </>
              ) : (
                <Button className="w-full" onClick={() => { dispatch({ type: "SET_DEMO_WALLET", payload: true }); setWalletOptionsOpen(false); }}>
                  Demo Cüzdan Bağla ({state.user.solBalance.toFixed(2)} SOL)
                </Button>
              )}
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
