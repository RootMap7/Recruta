import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { StageChip } from "@/components/ui/stage-chip/stage-chip";
import { cx } from "@/lib/cx";
import handshake from "./photos/handshake-nairobi.jpg";
import boardroom from "./photos/boardroom.jpg";

type PhotoProps = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  className?: string;
  /** A small piece of product UI laid over the photo. */
  children?: ReactNode;
};

/** A photograph in a rounded frame. It eases from a slight zoom to rest as it scrolls into view. */
export function Photo({ src, alt, sizes, className, children }: PhotoProps) {
  return (
    <figure className={cx("lp-reveal relative overflow-hidden rounded-lg bg-surface-sunken", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} quality={90} placeholder="blur" className="lp-zoom object-cover" />
      {children}
    </figure>
  );
}

/** The human side of the job, with the product's own chips laid over real photographs. */
export function People() {
  return (
    <section aria-labelledby="people-title" className="mx-auto grid w-full max-w-content gap-4 px-4 pb-16 md:px-6 lg:grid-cols-3 lg:pb-24">
      <div className="lp-reveal grid content-center gap-3 rounded-lg border border-line bg-surface p-6 md:p-8">
        <p className="text-eyebrow text-blue-ink">Why Recruta</p>
        <h2 id="people-title" className="font-display text-heading-1 text-balance">
          Hiring is people work. Recruta takes the paperwork.
        </h2>
        <p className="text-body-lg text-ink-muted">
          The calls, the interviews and the handshake are yours. The reading, the first drafts and the invoice are the
          part Recruta takes off your desk.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:col-span-2">
        <Photo
          src={boardroom}
          alt="A hiring team meeting around a long table in a bright boardroom"
          sizes="(min-width: 1024px) 410px, 50vw"
          className="aspect-square lg:aspect-[4/3]"
        >
          <figcaption className="absolute bottom-3 left-3">
            <StageChip stage="client_interview" />
          </figcaption>
        </Photo>
        <Photo
          src={handshake}
          alt="Two people shaking hands in an office in Nairobi"
          sizes="(min-width: 1024px) 410px, 50vw"
          className="aspect-square lg:aspect-[4/3]"
        >
          <figcaption className="absolute bottom-3 left-3">
            <StageChip stage="placed" />
          </figcaption>
        </Photo>
      </div>
    </section>
  );
}
