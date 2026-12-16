import { formatPrice } from "@/lib/catalog";
import CatalogAddButton from "./CatalogAddButton";
import type { BundleDeal, Course } from "@/types";
import BundleAddButton from "./BundleAddButton";
import { LoadOrderProvider, OrderedImage } from "./LoadOrder";
import Reveal from "./Reveal";
import TrackedCourseLink from "./TrackedCourseLink";

export default function BundleSection({
  bundles,
  menuBundles,
  courses = [],
  en,
}: {
  bundles: BundleDeal[];
  menuBundles: Course[];
  courses?: Course[];
  en: boolean;
}) {
  if (!bundles.length && !menuBundles.length) return null;
  const cookieBarsOnly = courses.find((c) => c.id === "34");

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
                    <TrackedCourseLink
                      key={course.id}
                      course={course}
                      listId="home_bundle"
                      listName={bundle.label}
                      index={index + 1}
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
                    </TrackedCourseLink>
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
                <div className="bundle-footer">
                  <div className="bundle-prices">
                    <s>{formatPrice(bundle.normalPrice)}</s>
                    <strong>{formatPrice(bundle.bundlePrice)}</strong>
                  </div>
                  <BundleAddButton
                    first={bundle.first}
                    second={bundle.second}
                    bundlePrice={bundle.bundlePrice}
                    en={en}
                    compact
                    placement="home_bundle_section"
                  />
                </div>
              </div>
            </article>
          );
        })}
        {menuBundles.map((course, bundleIndex) => {
          const isCookieCakeBundle = course.id === "26";
          const secondCourse =
            isCookieCakeBundle && cookieBarsOnly ? cookieBarsOnly : course;
          return (
            <article className="bundle-row" key={course.id}>
              <div className="bundle-pair">
                <LoadOrderProvider>
                  {course.gallery.slice(0, 2).map((src, index) => {
                    const cardCourse = index === 1 ? secondCourse : course;
                    const cardTitle = isCookieCakeBundle
                      ? index === 0
                        ? "Brown Butter Chocolate Cookie Birthday Cake"
                        : en
                          ? "Cookie Bars only"
                          : "Cookie Bars saja"
                      : course.name;
                    return (
                      <TrackedCourseLink
                        className="bundle-card"
                        course={cardCourse}
                        listId="home_bundle"
                        listName={course.name}
                        index={index + 1}
                        key={src}
                        ariaLabel={cardTitle}
                      >
                        <div className="photo">
                          <OrderedImage
                            fill
                            order={index}
                            src={src}
                            alt={cardTitle}
                            sizes="(max-width: 720px) 44vw, 24vw"
                          />
                        </div>
                        {isCookieCakeBundle && (
                          <>
                            <small>{cardCourse.category}</small>
                            <h3>{cardTitle}</h3>
                            <span className="bundle-single-price">
                              {index === 0
                                ? en
                                  ? "Included in bundle"
                                  : "Dalam paket"
                                : formatPrice(secondCourse.price)}
                            </span>
                          </>
                        )}
                      </TrackedCourseLink>
                    );
                  })}
                </LoadOrderProvider>
              </div>
              <div className="bundle-summary">
                <h3>
                  <TrackedCourseLink
                    course={course}
                    listId="home_bundle"
                    listName={course.name}
                    index={bundleIndex + 1}
                  >
                    {course.name}
                  </TrackedCourseLink>
                </h3>
                <p className="bundle-desc">
                  {isCookieCakeBundle && cookieBarsOnly
                    ? en
                      ? `2-menu bundle for ${formatPrice(course.price)}, or get Cookie Bars only for ${formatPrice(cookieBarsOnly.price)}.`
                      : `Bundling 2 menu ${formatPrice(course.price)}, atau pilih Cookie Bars saja ${formatPrice(cookieBarsOnly.price)}.`
                    : course.description}
                </p>
                <div className="bundle-footer">
                  <div className="bundle-prices">
                    <strong>{formatPrice(course.price)}</strong>
                  </div>
                  <CatalogAddButton
                    course={course}
                    bundlePlacement="home_bundle_section"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Reveal>
  );
}
