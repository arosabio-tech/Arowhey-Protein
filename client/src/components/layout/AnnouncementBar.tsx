import Link from "next/link";
import { Container } from "@/components/ui/Container";

export function AnnouncementBar() {
  return (
    <div className="bg-navy text-inverse">
      <Container className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 py-2.5 text-center text-xs font-medium tracking-wide sm:text-[13px]">
        <span>AROWHEY++ Sugar-Free Whey Protein Powder · 300 g (9 Sachets)</span>
        <Link
          href="/products/arowhey-sugar-free-whey-protein-powder"
          className="underline underline-offset-4 text-primary hover:text-light transition-colors"
        >
          Explore Chocolate &amp; Kesar Elaichi
        </Link>
      </Container>
    </div>
  );
}
