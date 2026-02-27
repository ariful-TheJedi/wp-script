import { useEffect, useMemo, useState } from "@wordpress/element";

const API_BASE_URL = (process.env.WP_REACT_API_URL || "/wp-json/wp/v2").replace(/\/+$/, "");

function decodeHtml(value) {
  if (!value) {
    return "";
  }

  const parser = new DOMParser();
  return parser.parseFromString(value, "text/html").documentElement.textContent || "";
}

function stripHtml(value) {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(value, max = 180) {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, max).trimEnd()}...`;
}

export function useLatestPost() {
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchLatestPost() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_BASE_URL}/posts?per_page=1&_embed`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`API request failed (${response.status})`);
        }

        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("No posts returned from API");
        }

        setPost(data[0]);
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }
        setError(fetchError.message || "Failed to fetch latest post");
      } finally {
        setIsLoading(false);
      }
    }

    fetchLatestPost();
    return () => controller.abort();
  }, []);

  const mappedPost = useMemo(() => {
    if (!post) {
      return {
        excerpt: "Latest post excerpt will appear here.",
        featuredImage: "",
        link: "",
        title: "Latest WordPress Post",
      };
    }

    const cleanExcerpt = truncate(stripHtml(decodeHtml(post?.excerpt?.rendered || "")));

    return {
      excerpt: cleanExcerpt || "No excerpt available.",
      featuredImage: post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "",
      link: post?.link || "",
      title: decodeHtml(post?.title?.rendered || "Untitled post"),
    };
  }, [post]);

  return {
    ...mappedPost,
    apiBaseUrl: API_BASE_URL,
    error,
    isLoading,
  };
}
