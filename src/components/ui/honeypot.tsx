import React from "react";

/* Spam trap: invisible to people and to screen readers, never focusable, but bots that fill every field fill it.
   lib/forms.ts sends its value and api/submit.ts silently drops any submission where it is not empty. */
export const Honeypot: React.FC = () => (
  <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
    <label htmlFor="hp-website">Leave this field empty</label>
    <input id="hp-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
  </div>
);
