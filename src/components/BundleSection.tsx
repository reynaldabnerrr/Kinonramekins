import Link from "next/link";
import { formatPrice } from "@/lib/catalog";
import type { BundleDeal } from "@/types";
import BundleAddButton from "./BundleAddButton";
import { LoadOrderProvider, OrderedImage } from "./LoadOrder";
import Reveal from "./Reveal";

export default function BundleSection({
  bundles,
  en,
}: {
  bundles: BundleDeal[];
  en: boolean;
}) {
  if (!bundles.length) return null;

  return (
    <Reveal
      as="section"
      className="shell bundle-section"
      aria-labelledby="bundle-title"
    >
      <div className="section-heading">
        <h2 id="bundle-title">{en ? "Bundle Package" : "Paket Bundling"}</h2>
      </div>
      <div className="bundle-list">
        {bundles.map((bundle) => {
          const pair = [bundle.first, bundle.second];
          return (
            <article className="bundle-row" key={bundle.label}>
              <LoadOrderProvider>
                <div className="bundle-pair">
                  {pair.map((course, index) => (
                    <Link
                      key={course.id}
                      href={"/menu/" + course.id}
                      className="bundle-card"
                    >
                      <div className="photo">
                        <OrderedImage
                          order={index}
                          fill
                          src={course.gallery[0]}
                          alt={course.name}
                          sizes="(max-width: 720px) 44vw, 24vw"
                        />
                      </div>
                      <small>{course.category}</small>
                      <h3>{course.name}</h3>
                      <span className="bundle-single-price">
                        {formatPrice(course.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              </LoadOrderProvider>
              <div className="bundle-summary">
                <h3>{bundle.label}</h3>
                <p className="bundle-desc">
                  {en
                    ? `Get both classes together with ${formatPrice(bundle.saving)} off automatically at checkout.`
                    : `Ambil dua kelas ini sekaligus dengan harga paket—potongan ${formatPrice(bundle.saving)} langsung terhitung di keranjang.`}
                </p>
                <div className="bundle-prices">
                  <s>{formatPrice(bundle.normalPrice)}</s>
                  <strong>{formatPrice(bundle.bundlePrice)}</strong>
                </div>
                <BundleAddButton
                  first={bundle.first}
                  second={bundle.second}
                  bundlePrice={bundle.bundlePrice}
                  en={en}
                />
              </div>
            </article>
          );
        })}
      </div>
    </Reveal>
  );
}
