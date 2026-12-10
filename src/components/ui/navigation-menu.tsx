import * as React from "react";
import { NavigationMenu as Primitive } from "@base-ui-components/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

/* wrappers take a plain string className (Base UI also allows a function) */
type Props<T extends React.ElementType> = Omit<React.ComponentProps<T>, "className"> & { className?: string };

/* shadcn "Navigation Menu" (base style) rebuilt on the Base UI primitive this project already ships.
   Same composition as the template:
     NavigationMenu > NavigationMenuList > NavigationMenuItem > (Trigger + Content > Link) | Link
   The popup, positioner and viewport live inside NavigationMenu, so callers only compose items. */

function NavigationMenu({ className, children, ...props }: Props<typeof Primitive.Root>) {
  return (
    <Primitive.Root data-slot="navigation-menu" className={cn("relative flex items-center", className)} {...props}>
      {children}
      <Primitive.Portal>
        <Primitive.Positioner
          sideOffset={10}
          align="start"
          collisionPadding={16}
          className="z-[60] h-[var(--positioner-height)] w-[var(--positioner-width)] max-w-[var(--available-width)] transition-[top,left,right,bottom] duration-200 ease-out"
        >
          <Primitive.Popup
            className={cn(
              "relative h-[var(--popup-height)] w-[var(--popup-width)] origin-[var(--transform-origin)] overflow-hidden rounded-card border border-brand-border bg-brand-white text-brand-ink shadow-[0_18px_40px_-12px_rgba(16,29,132,0.25)]",
              "transition-[opacity,transform,width,height] duration-200 ease-out",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
            )}
          >
            <Primitive.Viewport className="relative h-full w-full overflow-hidden" />
          </Primitive.Popup>
        </Primitive.Positioner>
      </Primitive.Portal>
    </Primitive.Root>
  );
}

function NavigationMenuList({ className, ...props }: Props<typeof Primitive.List>) {
  return <Primitive.List data-slot="navigation-menu-list" className={cn("flex list-none items-center gap-1", className)} aria-orientation={undefined} {...props} />;
}

function NavigationMenuItem({ className, ...props }: Props<typeof Primitive.Item>) {
  return <Primitive.Item data-slot="navigation-menu-item" className={cn("relative", className)} {...props} />;
}

const navigationMenuTriggerStyle = (extra?: string) =>
  cn(
    "group/trigger inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-pill px-3.5 font-display text-[16px] font-bold text-brand-ink outline-none transition-colors",
    "hover:bg-brand-blue-tint hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue/40",
    "data-[popup-open]:bg-brand-blue-tint data-[popup-open]:text-brand-blue aria-[current=page]:text-brand-blue",
    "group-data-[over]/hdr:text-white group-data-[over]/hdr:hover:bg-white/15 group-data-[over]/hdr:hover:text-white group-data-[over]/hdr:aria-[current=page]:bg-white/15 group-data-[over]/hdr:aria-[current=page]:text-white",
    extra
  );

function NavigationMenuTrigger({ className, children, ...props }: Props<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger data-slot="navigation-menu-trigger" className={cn(navigationMenuTriggerStyle(), className)} {...props}>
      {children}
      <Primitive.Icon className="transition-transform duration-200 group-data-[popup-open]/trigger:rotate-180">
        <ChevronDown size={14} aria-hidden />
      </Primitive.Icon>
    </Primitive.Trigger>
  );
}

function NavigationMenuContent({ className, ...props }: Props<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "w-[min(92vw,320px)] p-2 transition-[opacity,transform] duration-200 ease-out",
        "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
        className
      )}
      {...props}
    />
  );
}

function NavigationMenuLink({ className, ...props }: Props<typeof Primitive.Link>) {
  return <Primitive.Link data-slot="navigation-menu-link" className={cn("outline-none", className)} {...props} />;
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
};
