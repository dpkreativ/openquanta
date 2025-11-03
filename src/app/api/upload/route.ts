
import { NextRequest, NextResponse } from "next/server";
import { TurboFactory } from "@ardrive/turbo-sdk";
import { createHash } from "crypto";
import { Wallet } from "@project-serum/anchor";

// This is a placeholder for a real wallet
const placeholderWallet = {
    publicKey: { toBase58: () => "some_public_key" },
    signTransaction: async (tx: any) => tx,
    signAllTransactions: async (txs: any) => txs,
};

async function uploadToArDrive(wallet: any, file: File, metadata: any) {
    // Initialize Turbo with the user's wallet adapter
    const turbo = TurboFactory.authenticated({
      walletAdapter: wallet,
      token: "solana",
      gatewayUrl: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com",
    });
  
    // Convert File to Buffer for hashing
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentHash = createHash("sha256").update(buffer).digest("hex");
  
    // Upload metadata first
    const metadataStr = JSON.stringify({ ...metadata, contentHash });
    const metadataUpload = await turbo.uploadFile({
      fileStreamFactory: () => Buffer.from(metadataStr),
      fileSizeFactory: () => metadataStr.length,
      dataItemOpts: {
        tags: [
          { name: "Content-Type", value: "application/json" },
          { name: "App-Name", value: "OpenQuanta" },
          { name: "Type", value: "Metadata" },
        ],
      },
    });
  
    // Upload actual file
    const fileUpload = await turbo.uploadFile({
      fileStreamFactory: () => buffer,
      fileSizeFactory: () => buffer.length,
      dataItemOpts: {
        tags: [
          { name: "Content-Type", value: file.type },
          { name: "App-Name", value: "OpenQuanta" },
          { name: "Type", value: "Research-Paper" },
          { name: "File-Name", value: file.name },
        ],
      },
    });
  
    return {
      metadataUri: `https://arweave.net/${metadataUpload.id}`,
      contentUri: `https://arweave.net/${fileUpload.id}`,
      contentHash,
    };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const metadata = JSON.parse(formData.get("metadata") as string);

    // TODO: Replace with actual wallet from the session
    const wallet = placeholderWallet;

    const result = await uploadToArDrive(wallet, file, metadata);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Upload API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
