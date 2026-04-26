import { useEffect, useState } from "react";
import { publicApi } from "./api";
import {
  works as mockWorks,
  showreel as mockShowreel,
  testimonials as mockTestimonials,
  services as mockServices,
  skills as mockSkills,
  journey as mockJourney
} from "../data/mock";

/**
 * Hook that loads from `/api/content/{key}` and falls back to provided mock
 * data if the API is unreachable. Keeps the public site rock-solid even when
 * the backend is restarting.
 */
export function useContent(key, fallback, { sortBy = "order" } = {}) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;
    publicApi
      .get(`/content/${key}`)
      .then((res) => {
        if (!alive) return;
        const next = res.data;
        if (Array.isArray(next)) {
          if (next.length === 0) {
            setData(fallback);
          } else if (sortBy && next[0] && sortBy in next[0]) {
            setData([...next].sort((a, b) => (a[sortBy] ?? 0) - (b[sortBy] ?? 0)));
          } else {
            setData(next);
          }
        } else if (next && typeof next === "object") {
          setData(next);
        }
      })
      .catch((e) => alive && setError(e))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, loading, error };
}

export const useWorks = () => useContent("works", mockWorks);
export const useShowreel = () => useContent("showreel", mockShowreel);
export const useTestimonials = () => useContent("testimonials", mockTestimonials);
export const useServices = () => useContent("services", mockServices);
export const useSkills = () => useContent("skills", mockSkills);
export const useJourney = () => useContent("journey", mockJourney);
export const useSEO = () =>
  useContent("seo", {
    title: "Yash Bakarania — Motion Artist",
    description: "3D Animation & Motion Graphics. From still ideas to moving stories.",
    keywords: "motion artist, 3d animation, motion graphics",
    og_image: "",
    og_url: "",
    twitter_handle: "@yash_bakaraniya",
    theme_color: "#FF5F1F",
    favicon_url: ""
  });
