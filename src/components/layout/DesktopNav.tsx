import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "../ui/navigation-menu";

/* The desktop menu lives in its own chunk: phones show the hamburger drawer instead,
   so they never download the menu library or its popup positioning code. */
const LINKS: [string, string][] = [
  ["/", "Home"],
  ["/locations", "Location"],
  ["/make-your-own", "Make your own"],
  ["/dreams", "Dreams"],
  ["/#careers", "Careers"],
  ["/contact", "Contact"],
];

export const DesktopNav: React.FC = () => {
  const location = useLocation();
  const active = (href: string) => !href.includes("#") && location.pathname === href;

  return (
    <NavigationMenu aria-label="Primary" className="hidden lg:flex">
      <NavigationMenuList>
        {LINKS.map(([href, label]) => (
          <NavigationMenuItem key={href}>
            <NavigationMenuLink render={<Link to={href} />} active={active(href)} className={navigationMenuTriggerStyle()}>
              {label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}

      </NavigationMenuList>
    </NavigationMenu>
  );
};
