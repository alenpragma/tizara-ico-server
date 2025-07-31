
// // utils/updateTizaraPrice.ts
// import axios from "axios";
// import prisma from "../../shared/prisma";

// const updateTizaraPrice = async () => {
//     try {
//         const response = await axios.get("https://api.tizarax.com/api/v1/coins/tizara-price");

//         if (response.data?.success && response.data.data?.defaultPrice) {
//             const newPrice = response.data.data.defaultPrice;

//             // Update the latest CoinSetting or create a new one
//             await prisma.coinSetting.updateMany({
//                 data: {
//                     coinPrice: newPrice,
//                     updatedAt: new Date(),
//                 },
//             });

//             console.log(`[✓] Coin price updated: ${newPrice}`);
//         } else {
//             console.warn("[!] Unexpected response format from Tizarax API");
//         }
//     } catch (error) {
//         console.error("[×] Error updating coin price:", error);
//     }
// };

// export default updateTizaraPrice;
