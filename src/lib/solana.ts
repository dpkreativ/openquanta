import { Program, AnchorProvider, web3 } from "@coral-xyz/anchor";
import { Connection, PublicKey, SystemProgram, Keypair } from "@solana/web3.js";
import { OpenQuanta } from "./open_quanta";
import { idl } from "./open_quanta_idl";
import { PROGRAM_ID, COLLECTION_MINT } from "./config";
import { MPL_CORE_PROGRAM_ID } from "@metaplex-foundation/mpl-core";

export function getProgram(connection: Connection, wallet: any) {
  console.log("idl:", idl);
  const provider = new AnchorProvider(connection, wallet, AnchorProvider.defaultOptions());
  const program = new Program<OpenQuanta>(idl, PROGRAM_ID, provider);
  return program;
}

export const getAuthorProfilePDA = (author: PublicKey) => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("author_profile"), author.toBuffer()],
    PROGRAM_ID
  )[0];
};

export const getPaperIdCounterPDA = () => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("paper_id_counter"), Buffer.from("openQuanta")],
    PROGRAM_ID
  )[0];
};

export const getCollectionRegistryPDA = () => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("collections_registry"), Buffer.from("openQuanta")],
    PROGRAM_ID
  )[0];
};

export const getOqNftMintAuthorityPDA = () => {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("openQuanta_Nft_Mint_Authority")],
    PROGRAM_ID
  )[0];
};

export const getResearchPaperPDA = (author: PublicKey, paperId: string) => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("paper"),
            author.toBuffer(),
            Buffer.from(paperId)
        ],
        PROGRAM_ID
    )[0];
};

export async function initializeAuthorProfile(program: Program<OpenQuanta>, author: PublicKey, profileUri: string, fieldOfStudy: string) {
    const authorProfilePDA = getAuthorProfilePDA(author);

    return program.methods
        .initializeAuthorProfile(
            profileUri,
            fieldOfStudy
        )
        .accounts({
            author: author,
            authorProfile: authorProfilePDA,
            systemProgram: SystemProgram.programId
        })
        .rpc();
}

export async function submitPaper(program: Program<OpenQuanta>, author: PublicKey, title: string, arweaveHash: string, fieldOfResearch: string, paperVersion: string, coAuthors: PublicKey[]) {
    const paperIdPDA = getPaperIdCounterPDA();
    const authorProfilePDA = getAuthorProfilePDA(author);
    const collectionRegistryPDA = getCollectionRegistryPDA();
    const oqNftMintAuthorityPDA = getOqNftMintAuthorityPDA();

    const counterAccount = await program.account.paperIdCounter.fetch(paperIdPDA);
    const nextId = counterAccount.currentId.toNumber() + 1;
    const formattedId = `OQ-${String(nextId).padStart(7, '0')}`;
    const researchPaperPDA = getResearchPaperPDA(author, formattedId);

    const nftAssetKeypair = Keypair.generate();

    return program.methods
        .submitPaper(
            title,
            arweaveHash,
            fieldOfResearch,
            paperVersion,
            coAuthors
        )
        .accounts({
            paperSubmitter: author,
            paperIdAssigner: paperIdPDA,
            authorProfile: authorProfilePDA,
            researchPaper: researchPaperPDA,
            collectionRegistry: collectionRegistryPDA,
            collection: COLLECTION_MINT,
            oqNftMintAuthority: oqNftMintAuthorityPDA,
            nftAsset: nftAssetKeypair.publicKey,
            mplCore: MPL_CORE_PROGRAM_ID,
            systemProgram: SystemProgram.programId
        })
        .signers([nftAssetKeypair])
        .rpc();
}
