import { useQuery } from "@tanstack/react-query";
import { fetchSiteUser } from "@/lib/cbf";

export function useSiteUser() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["siteUser"],
    queryFn: fetchSiteUser,
    staleTime: 5 * 60 * 1000,
  });

  return {
    user: data?.user,
    site: data?.site,
    isLoading,
    error,
  };
}
