// utils/updateTizaraPrice.ts
import axios from "axios";
import { errorlogger } from "../../shared/logger";
import prisma from "../../shared/prisma";

const updateTizaraPrice = async () => {
    try {
        const response = await axios.get(
            "https://api.geckoterminal.com/api/v2/networks/bsc/pools/0x203572fa123ddcea04c8b54abeb29b3f8e16713567eeb3fcca79bbe044c69c3f"
        );

        const newPrice = response.data?.data?.attributes?.base_token_price_usd;

        if (newPrice) {
            await prisma.coinSetting.updateMany({
                data: {
                    coinPrice: parseFloat(newPrice),
                    updatedAt: new Date(),
                },
            });

            console.log(`[✓] Coin price updated: ${newPrice}`);
        } else {
            console.warn("[!] Could not find price in GeckoTerminal API response");
        }
    } catch (error) {
        errorlogger.error(" Error updating coin price:", JSON.stringify(error));
    }
};

export default updateTizaraPrice;
