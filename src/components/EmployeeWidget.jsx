import { useState } from "@wordpress/element";
import { useLatestPost } from "../services/useLatestPost";

export default function EmployeeWidget() {
  const [likes, setLikes] = useState(0);
  const [showMore, setShowMore] = useState(false);

  const { title, excerpt, featuredImage, link, isLoading, error } = useLatestPost();

  const backgroundStyle = featuredImage
    ? {
        backgroundImage: `linear-gradient(135deg, rgba(15,23,42,0.75), rgba(15,23,42,0.4)), url("${featuredImage}")`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }
    : {
        backgroundImage: "linear-gradient(135deg, #0f172a, #334155)",
      };

  return (
    <section className="mx-auto my-8 w-full max-w-sm">
      <article
        style={backgroundStyle}
        className="overflow-hidden rounded-2xl border border-slate-300/40 shadow-xl shadow-slate-900/20"
      >
        <div className="bg-slate-900/20 p-6 text-white backdrop-blur-[1px]">
          <p key="latest-post-label" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-200/90">
            Latest Post
          </p>

          {isLoading ? (
            <h3 key="post-title-loading" className="mt-2 text-2xl font-bold">
              Loading post...
            </h3>
          ) : (
            <h3 key="post-title-ready" className="mt-2 text-2xl font-bold leading-tight">
              {title}
            </h3>
          )}

          <p key="post-excerpt" className="mt-3 text-sm leading-6 text-slate-100/95">
            {error ? "Could not load post from API URL. Check your .env value." : excerpt}
          </p>

          <div key="post-actions" className="mt-5 flex flex-wrap gap-3">
            <button
              key="like-button"
              type="button"
              onClick={() => setLikes((count) => count + 1)}
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Like ({likes})
            </button>
            <button
              key="toggle-details-button"
              type="button"
              onClick={() => setShowMore((value) => !value)}
              className="rounded-lg border border-white/70 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {showMore ? "Hide details" : "Show details"}
            </button>
            {link && !isLoading && !error ? (
              <a
                key="read-post-link"
                href={link}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-white/70 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Read post
              </a>
            ) : null}
          </div>

          {showMore ? (
            <div key="details-panel" className="mt-4 rounded-xl border border-white/20 bg-slate-950/30 p-3 text-sm text-slate-100">
              API data source: <code key="api-env-var">WP_REACT_API_URL</code> from your <code key="env-file">.env</code> file.
            </div>
          ) : null}
        </div>
      </article>
    </section>
  );
}
