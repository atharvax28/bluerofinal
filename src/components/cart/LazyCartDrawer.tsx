import React, { Suspense, lazy, useState } from "react";
import { useCart } from "../../lib/cart-context";

// the drawer loads the first time the bag is opened
const CartDrawer = lazy(() => import("./CartDrawer").then((m) => ({ default: m.CartDrawer })));

export const LazyCartDrawer: React.FC = () => {
  const { isOpen } = useCart();
  const [seen, setSeen] = useState(false);
  if (isOpen && !seen) setSeen(true);
  return seen ? (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  ) : null;
};
