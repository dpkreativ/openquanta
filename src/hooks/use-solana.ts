import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useMemo } from "react";
import { getProgram } from "@/lib/solana";

export const useSolana = () => {
    const { connection } = useConnection();
    const wallet = useWallet();

    const program = useMemo(() => {
        if (connection && wallet) {
            return getProgram(connection, wallet);
        }
        return null;
    }, [connection, wallet]);

    return { program, connection, wallet };
};