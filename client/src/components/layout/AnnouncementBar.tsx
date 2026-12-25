import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_CONTENT } from "@/data/homepageContent";

export function AnnouncementBar() {
  return (
    <div className="bg-navy text-inverse">
      <Container className="flex flex-wrap items-center justify-center gap-x-1 py-2.5 text-center text-xs font-medium tracking-wide sm:text-[13px]">
        <span>{HOMEPAGE_CONTENT.announcementBar.prefix}</span>
        <Link
          href="/products/arowhey-sugar-free-whey-protein-powder"
          className="underline underline-offset-4 text-primary hover:text-light transition-colors"
        >
          {HOMEPAGE_CONTENT.announcementBar.linkLabel}
        </Link>
      </Container>
    </div>
  );
}
