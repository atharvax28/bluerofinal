import React from "react";
import { ProductIntro } from "./ProductIntro";
import { Founder } from "./Founder";
import { Journey } from "./Journey";
import { ProductVideo } from "./ProductVideo";
import { Proof } from "./Proof";
import { CareersSection } from "./CareersSection";
import { CtaBand } from "./CtaBand";

/* Everything under the hero: loaded after the hero has painted. Careers sits near the bottom, above the closing band. */
export const HomeRest: React.FC = () => (
  <>
    <ProductIntro />
    <Founder />
    <Journey />
    <ProductVideo />
    <Proof />
    <CareersSection />
    <CtaBand />
  </>
);
