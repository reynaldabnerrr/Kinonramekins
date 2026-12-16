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
  title,
}: {
  bundles: BundleDeal[];
  menuBundles: Course[];
  courses?: Course[];
  en: boolean;
  title: string;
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
        <h2 id="bundle-title">{title}</h2>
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
                          alt={course.galleryAlts?.[0]?.trim() || ""}
                          sizes="(max-width: 720px) 44vw, 24vw"
                        />
                      </div>
                      <h3>{course.name}</h3>
                    </TrackedCourseLink>
                  ))}
                </div>
              </LoadOrderProvider>
              <div className="bundle-summary">
                <div className="bundle-meta">
                  <span className="bundle-pill">
                    {en
                      ? `Save ${formatPrice(bundle.saving)}`
                      : `Hemat ${formatPrice(bundle.saving)}`}
                  </span>
                  <h3>{bundle.label}</h3>
                  <p className="bundle-desc">
                    {en
                      ? "2 classes · discount applies in cart"
                      : "2 kelas · potongan otomatis di keranjang"}
                  </p>
                </div>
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
          const displayTitle = isCookieCakeBundle
            ? "Cookie Birthday Cake + Cookie Bars"
            : course.name;
          return (
            <article className="bundle-row" key={course.id}>
              <div className="bundle-pair">
                <LoadOrderProvider>
                  {course.gallery.slice(0, 2).map((src, index) => {
                    const cardCourse = index === 1 ? secondCourse : course;
                    const cardTitle = isCookieCakeBundle
                      ? index === 0
                        ? "Brown Butter Cookie Birthday Cake"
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
                            alt={
                              isCookieCakeBundle
                                ? ""
                                : course.galleryAlts?.[index]?.trim() || ""
                            }
                            sizes="(max-width: 720px) 44vw, 24vw"
                          />
                        </div>
                        {isCookieCakeBundle && <h3>{cardTitle}</h3>}
                      </TrackedCourseLink>
                    );
                  })}
                </LoadOrderProvider>
              </div>
              <div className="bundle-summary">
                <div className="bundle-meta">
                  <span className="bundle-pill">
                    {en ? "2-in-1 bundle" : "Paket 2 menu"}
                  </span>
                  <h3>
                    <TrackedCourseLink
                      course={course}
                      listId="home_bundle"
                      listName={course.name}
                      index={bundleIndex + 1}
                    >
                      {displayTitle}
                    </TrackedCourseLink>
                  </h3>
                  <p className="bundle-desc">
                    {isCookieCakeBundle && cookieBarsOnly
                      ? en
                        ? `Or get Cookie Bars only for ${formatPrice(cookieBarsOnly.price)}`
                        : `Atau Cookie Bars saja ${formatPrice(cookieBarsOnly.price)}`
                      : course.description}
                  </p>
                </div>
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
