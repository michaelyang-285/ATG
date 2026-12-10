export const directoryStream = "G-KDNTELE8CF";

export function directoryItem(price: number, variant?: string) {
  return { item_id: "atg_annual", item_name: "ATG annual directory listing",
    ...(variant ? { item_variant: variant } : {}), price, quantity: 1 };
}
