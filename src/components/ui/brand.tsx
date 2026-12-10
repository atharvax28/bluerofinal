import React from "react";

/* The word "Bluero" is always set in Asap Condensed (the display face), even in the middle of a sentence that is
   otherwise Poppins. Asap Condensed runs a little smaller than Poppins at the same size, so it is nudged up 8% to sit
   evenly with the words around it. Wherever visible text mentions Bluero, put the text through withBrand(). */
const BRAND = /(bluero)/gi;

export const Brand: React.FC<{ children?: React.ReactNode }> = ({ children = "Bluero" }) => (
  <span className="font-display font-extrabold tracking-[-0.01em] text-[1.08em] leading-none">{children}</span>
);

/** Splits a string on the word Bluero and wraps each match in <Brand>, keeping the original capitalisation. */
export const withBrand = (text: string): React.ReactNode[] =>
  text.split(BRAND).map((part, i) => (i % 2 === 1 ? <Brand key={i}>{part}</Brand> : part));
