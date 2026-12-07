export const CARD_BRANDS = {
  visa: { name: "Visa", image: "/images/credit-cards/visa.svg", width: 32, height: 20 },
  mastercard: { name: "Mastercard", image: "/images/credit-cards/mastercard.svg", width: 32, height: 20 },
  amex: { name: "American Express", image: "/images/credit-cards/amex.svg", width: 32, height: 20 },
  jcb: { name: "JCB", image: "/images/credit-cards/jcb.svg", width: 32, height: 20 },
};

export type CardBrand = (typeof CARD_BRANDS)[keyof typeof CARD_BRANDS];

const PREFIX_LENGTH = 4;
const PREFIX_RANGES = {
  mastercard: { min: 2221, max: 2720 },
  jcb: { min: 3528, max: 3589 },
};

export function getCardBrand(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, "");
  if (/^4/.test(digits)) return CARD_BRANDS.visa;
  if (/^5[1-5]/.test(digits)) return CARD_BRANDS.mastercard;
  if (/^3[47]/.test(digits)) return CARD_BRANDS.amex;
  if (/^(1800|2131)/.test(digits)) return CARD_BRANDS.jcb;
  if (digits.length < PREFIX_LENGTH) return null;

  const prefix = Number(digits.slice(0, PREFIX_LENGTH));
  if (prefix >= PREFIX_RANGES.mastercard.min && prefix <= PREFIX_RANGES.mastercard.max) return CARD_BRANDS.mastercard;
  if (prefix >= PREFIX_RANGES.jcb.min && prefix <= PREFIX_RANGES.jcb.max) return CARD_BRANDS.jcb;
  return null;
}
