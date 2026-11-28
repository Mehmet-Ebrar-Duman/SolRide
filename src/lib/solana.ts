import { clusterApiUrl, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

export const SOLANA_ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC ?? clusterApiUrl("devnet");

/**
 * Symbolic SolRide escrow vault on Devnet.
 * In production this would be a PDA owned by the SolRide escrow program.
 */
export const ESCROW_VAULT = "9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin";

export const MIN_ESCROW_SOL = 0.001;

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

/** Generates a realistic-looking 88 character base58 demo signature. */
export function generateDemoSignature(): string {
  const bytes = new Uint8Array(64);
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = "";
  for (let i = 0; i < 88; i += 1) {
    out += BASE58_ALPHABET[bytes[i % bytes.length] % BASE58_ALPHABET.length];
  }
  return out;
}

export function solscanTxUrl(signature: string): string {
  return `https://solscan.io/tx/${signature}?cluster=devnet`;
}

export function solscanAddressUrl(address: string): string {
  return `https://solscan.io/account/${address}?cluster=devnet`;
}
