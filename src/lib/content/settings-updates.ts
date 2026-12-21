import type { RawDoc } from "./source";

// The Diwali welcome popup is replaced by the New Year sale artwork until the admin
// panel gets a new popup image. The asset guard means any later CMS image wins.
const diwaliPopup = "image-1810311d82b65da8e14f66ed5c74fbd10eb359ae-1448x1086-jpg";

export function applySettingsUpdates(docs: RawDoc[]): RawDoc[] {
  return docs.map((doc) => {
    if (doc._type !== "siteSettings") return doc;
    const popup = doc.welcomePopup as { image?: { asset?: { _ref?: string } } } | undefined;
    if (popup?.image?.asset?._ref !== diwaliPopup) return doc;
    return {
      ...doc,
      welcomePopup: {
        ...popup,
        image: {
          _type: "image",
          alt: "My Trip World New Year Blockbuster Sale, holidays for 2027: flight, hotel and transport in one offer price, starting from ₹39,999 for Vietnam, Singapore, Bali and a Europe cruise.",
          _sanityAsset: "image@file://{{ROOT}}/public/promos/new-year-blockbuster-popup.jpg",
        },
        link: "/tour-packages/",
      },
    };
  });
}
