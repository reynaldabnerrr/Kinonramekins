function Line({
  width = "100%",
  height = 16,
  radius = 8,
  className = "",
}: {
  width?: string;
  height?: number;
  radius?: number;
  className?: string;
}) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

function CardSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div>
        <div className="photo skeleton" />
        <Line width="42%" height={13} className="sk-mt-sm" />
        <Line width="92%" height={18} className="sk-mt-xs" />
        <Line width="64%" height={18} className="sk-mt-xs" />
      </div>
      <div className="sk-card-foot">
        <Line width="38%" height={18} />
        <span className="skeleton sk-round" />
      </div>
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <main id="konten" aria-busy="true" aria-label="Memuat konten">
      <section className="feature light">
        <div className="shell hero">
          <div className="hero-copy">
            <div className="heading">
              <Line width="min(78%, 420px)" height={76} radius={18} />
            </div>
            <div className="intro">
              <Line width="100%" height={18} />
              <Line width="88%" height={18} className="sk-mt-xs" />
              <Line width="56%" height={18} className="sk-mt-xs" />
              <div className="actions sk-mt-md">
                <Line width="190px" height={52} radius={50} />
              </div>
            </div>
          </div>
          <div className="cookie skeleton sk-hero-photo" />
          <div className="caption">
            <Line width="240px" height={18} />
          </div>
        </div>
      </section>
      <section className="shell video-section">
        <div className="section-heading">
          <Line width="280px" height={42} radius={12} />
        </div>
        <div className="favorites-grid">
          {Array.from({ length: 5 }, (_, i) => (
            <div className="video-card" key={i}>
              <div className="video-frame skeleton" />
              <Line width="70%" height={16} className="sk-mt-sm" />
            </div>
          ))}
        </div>
      </section>
      <section className="shell picks">
        <div className="section-heading">
          <Line width="240px" height={42} radius={12} />
          <Line width="130px" height={18} />
        </div>
        <div className="cards">
          {Array.from({ length: 4 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </section>
    </main>
  );
}

export function MenuSkeleton() {
  return (
    <main
      id="konten"
      className="shell page catalog-page"
      aria-busy="true"
      aria-label="Memuat menu"
    >
      <div className="catalog-top">
        <div>
          <Line width="min(80%, 380px)" height={56} radius={14} />
          <Line width="min(92%, 480px)" height={18} className="sk-mt-md" />
        </div>
        <div className="filters">
          <Line width="100%" height={46} radius={50} />
          <div className="filters-selects">
            <Line width="100%" height={46} radius={50} />
            <Line width="100%" height={46} radius={50} />
          </div>
        </div>
      </div>
      <div className="categories sk-pills">
        {Array.from({ length: 8 }, (_, i) => (
          <Line
            key={i}
            width={i < 3 ? "92px" : "116px"}
            height={44}
            radius={50}
          />
        ))}
      </div>
      <div className="catalog-results-heading">
        <div>
          <Line width="180px" height={34} radius={10} />
          <Line width="120px" height={15} className="sk-mt-xs" />
        </div>
      </div>
      <div className="cards">
        {Array.from({ length: 8 }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </main>
  );
}

export function MenuDetailSkeleton() {
  return (
    <main
      id="konten"
      className="shell detail"
      aria-busy="true"
      aria-label="Memuat detail menu"
    >
      <Line width="140px" height={18} className="sk-mb-md" />
      <div className="split">
        <div className="gallery">
          <div className="skeleton sk-detail-photo" />
          <div className="sk-thumbs">
            {Array.from({ length: 3 }, (_, i) => (
              <Line key={i} width="84px" height={84} radius={12} />
            ))}
          </div>
        </div>
        <article>
          <Line width="130px" height={16} />
          <Line width="92%" height={40} radius={12} className="sk-mt-sm" />
          <Line width="70%" height={40} radius={12} className="sk-mt-xs" />
          <Line width="100%" height={17} className="sk-mt-md" />
          <Line width="85%" height={17} className="sk-mt-xs" />
          <div className="sk-tags">
            <Line width="98px" height={30} radius={50} />
            <Line width="88px" height={30} radius={50} />
          </div>
          <div className="buy">
            <Line width="120px" height={28} />
            <Line width="210px" height={52} radius={50} />
          </div>
          <Line width="160px" height={24} className="sk-mt-md" />
          <Line width="95%" height={17} className="sk-mt-sm" />
          <Line width="75%" height={17} className="sk-mt-xs" />
        </article>
      </div>
    </main>
  );
}

export function GuideSkeleton() {
  return (
    <main
      id="konten"
      className="shell page guide"
      aria-busy="true"
      aria-label="Memuat panduan"
    >
      <section className="split guide-top">
        <div>
          <Line width="min(75%, 320px)" height={64} radius={14} />
          <Line width="90%" height={18} className="sk-mt-md" />
          <Line width="72%" height={18} className="sk-mt-xs" />
          <Line width="160px" height={50} radius={50} className="sk-mt-md" />
        </div>
        <div className="guide-steps">
          {Array.from({ length: 3 }, (_, i) => (
            <div className="sk-step" key={i}>
              <span className="skeleton sk-circle" />
              <div className="sk-step-body">
                <Line width="180px" height={26} />
                <Line width="90%" height={17} className="sk-mt-sm" />
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="guide-faq">
        <div className="guide-faq-aside">
          <Line width="240px" height={44} radius={12} />
          <Line width="86%" height={16} className="sk-mt-sm" />
          <Line width="65%" height={16} className="sk-mt-xs" />
        </div>
        <div className="faq-list">
          {Array.from({ length: 6 }, (_, i) => (
            <div className="sk-faq-row" key={i}>
              <Line width={`${60 + (i % 3) * 12}%`} height={22} />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
