import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getStoredToken, portfolioApi } from "../services/api";

export const PORTFOLIO_QUERY_KEY = ["portfolio-bundle"] as const;

export function usePortfolioBundle() {
  return useQuery({
    queryKey: PORTFOLIO_QUERY_KEY,
    queryFn: portfolioApi.getBundle,
    staleTime: 60_000,
  });
}

export function useProjectDetail(slug: string | undefined) {
  return useQuery({
    queryKey: ["project", slug],
    queryFn: () => portfolioApi.getProjectBySlug(slug!),
    enabled: Boolean(slug),
  });
}

export function useAdminSession() {
  const token = getStoredToken();
  return useQuery({
    queryKey: ["admin-me", token],
    queryFn: portfolioApi.getMe,
    enabled: Boolean(token),
    retry: false,
  });
}

export function useInvalidatePortfolio() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: PORTFOLIO_QUERY_KEY });
    qc.invalidateQueries({ queryKey: ["project"] });
    qc.invalidateQueries({ queryKey: ["admin-stats"] });
  };
}
