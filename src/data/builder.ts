export interface BuilderOption {
  id: string;
  label: string;
  description?: string;
}

export interface BuilderSize {
  id: string;
  label: string;
  price: number;
}

/* Prices from the deck: one flat price per size — butter, cheese and every topping are included. */
export const builderSizes: BuilderSize[] = [
  { id: "small", label: "Small", price: 280 },
  { id: "large", label: "Large", price: 350 },
];

export const builderButters: BuilderOption[] = [
  { id: "butter", label: "Butter", description: "Classic salted butter whipped into the potato" },
  { id: "garlic_butter", label: "Garlic Butter", description: "Butter infused with garlic" },
  { id: "chilli_butter", label: "Chilli Butter", description: "Butter with a chilli kick" },
];

/* Cheese comes in every cup, so it is shown as a note rather than a choice. */
export const CHEESE_NOTE = "Cheese and butter come in every cup.";

/* The only toppings for now (16 choices in total: 1 cheese + 3 butters + 12 toppings). */
export const builderToppings: BuilderOption[] = [
  { id: "olives", label: "Black Olives" },
  { id: "jalapenos", label: "Jalapeños" },
  { id: "spicy_corn", label: "Spicy Corn" },
  { id: "salsa", label: "Salsa" },
  { id: "baked_beans", label: "Baked Beans" },
  { id: "mint_mayo", label: "Mint Mayo" },
  { id: "butter_corn", label: "Butter Corn" },
  { id: "sweet_tangy_pickle", label: "Sweet & Tangy Pickle" },
  { id: "pickled_onion", label: "Pickled Onion" },
  { id: "russian_salad", label: "Russian Salad" },
  { id: "macaroni_salad", label: "Cheese Macaroni Salad" },
  { id: "caramelised_onion", label: "Caramelised Onion" },
];

export const DEFAULT_TOPPINGS = ["olives", "spicy_corn", "salsa"];
