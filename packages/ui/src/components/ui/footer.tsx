import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "../../libs/utils";

function Footer({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="footer"
      className={cn("border-t bg-surface-container", className)}
      {...props}
    />
  );
}

/** The brand, then one column per group of links: stacked on a phone, two by two on a tablet, one row on a desktop. */
function FooterGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="footer-grid"
      className={cn(
        "grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,4fr)_minmax(0,3fr)] lg:gap-8",
        className,
      )}
      {...props}
    />
  );
}

function FooterBrand({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="footer-brand"
      className={cn("flex flex-col items-start gap-3 sm:col-span-2 lg:col-span-1", className)}
      {...props}
    />
  );
}

function FooterTagline({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="footer-tagline"
      className={cn("max-w-measure text-small text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

/** One group of the footer, rendered as the element the caller passes (`nav` for links, `section` for contact). */
function FooterColumn({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="footer-column"
      className={cn("flex min-w-0 flex-col items-start gap-3", className)}
      {...props}
    />
  );
}

function FooterColumnTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      data-slot="footer-column-title"
      className={cn("text-small font-semibold", className)}
      {...props}
    />
  );
}

/** The links of a column, each at least a small control tall so a finger lands on one. */
function FooterLinks({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="footer-links"
      className={cn("flex flex-col [&>li>a]:min-h-control-sm", className)}
      {...props}
    />
  );
}

function FooterNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="footer-note"
      className={cn("text-meta text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

function FooterAddress({ className, ...props }: React.ComponentProps<"address">) {
  return (
    <address
      data-slot="footer-address"
      className={cn(
        "flex flex-col items-start gap-2 text-small not-italic text-muted-foreground [&_a]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** The last line: copyright and publisher on one side, the language switch on the other. */
function FooterBottom({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="footer-bottom"
      className={cn(
        "flex flex-col items-start gap-3 border-t py-6 text-meta text-muted-foreground sm:flex-row sm:items-center sm:justify-between [&>a]:min-h-control-sm [&>a]:gap-2",
        className,
      )}
      {...props}
    />
  );
}

export {
  Footer,
  FooterAddress,
  FooterBottom,
  FooterBrand,
  FooterColumn,
  FooterColumnTitle,
  FooterGrid,
  FooterLinks,
  FooterNote,
  FooterTagline,
};
