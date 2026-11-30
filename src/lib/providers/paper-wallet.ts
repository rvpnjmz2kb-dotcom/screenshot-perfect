import type { SnapshotReader, WalletProvider } from "./contracts";
import type { AccountSnapshot } from "@/lib/trading/types";

export class PaperWalletProvider implements WalletProvider {
  constructor(private readonly read: SnapshotReader) {}

  getSnapshot(): Promise<AccountSnapshot> {
    return this.read();
  }
}