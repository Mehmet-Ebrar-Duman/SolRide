import { clusterApiUrl, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

export const SOLANA_ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC ?? clusterApiUrl("devnet");

export const DEVNET_GENESIS_HASH = "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG";
export const SOLANA_FAUCET_URL = "https://faucet.solana.com/";

export const ESCROW_VAULT = process.env.NEXT_PUBLIC_DEVNET_ESCROW_VAULT?.trim() ?? "";

export function solToLamports(sol: number): number {
  return Math.max(1, Math.round(sol * LAMPORTS_PER_SOL));
}

export function lamportsToSol(lamports: number): number {
  return lamports / LAMPORTS_PER_SOL;
}

export function truncateAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function isValidPublicKey(value: string): boolean {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** Encodes 64 random bytes as a local demo transaction identifier. */
export function generateDemoSignature(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(64));
  let value = BigInt(0);
  for (let index = 0; index < bytes.length; index++) {
    value = (value << BigInt(8)) | BigInt(bytes[index]);
  }
  let encoded = "";
  while (value > BigInt(0)) {
    encoded = BASE58_ALPHABET[Number(value % BigInt(58))] + encoded;
    value /= BigInt(58);
  }
  const firstNonZero = bytes.findIndex((byte) => byte !== 0);
  return "1".repeat(firstNonZero < 0 ? bytes.length : firstNonZero) + encoded;
}

export function solscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}?cluster=devnet`;
}

export function solscanAddressUrl(address: string): string {
  return `https://solscan.io/account/${address}?cluster=devnet`;
}
