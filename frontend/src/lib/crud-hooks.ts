import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type QueryKey = readonly [string, ...unknown[]];

interface CrudHooksConfig {
  basePath: string;
  queryKey: string;
  queryKeySingle?: string;
}

export function createCrudHooks<T, TCreate, TUpdate>({ basePath, queryKey, queryKeySingle }: CrudHooksConfig) {
  const singleKey = queryKeySingle ?? queryKey;

  function useList(businessId: string, search?: string) {
    return useQuery<T[]>({
      queryKey: [queryKey, businessId, search] as QueryKey,
      queryFn: async () => {
        const params: Record<string, string | number | boolean | undefined> = {};
        if (search) params.search = search;
        return api.get<T[]>(`/businesses/${businessId}${basePath}`, params);
      },
      enabled: !!businessId,
    });
  }

  function useGet(businessId: string, id: string | undefined) {
    return useQuery<T>({
      queryKey: [singleKey, businessId, id] as QueryKey,
      queryFn: () => api.get<T>(`/businesses/${businessId}${basePath}/${id}`),
      enabled: !!businessId && !!id,
    });
  }

  function useCreate(businessId: string) {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: async (data: TCreate) => {
        const res = await api.post<T>(`/businesses/${businessId}${basePath}`, data);
        return res as T;
      },
      onSuccess: () => { qc.invalidateQueries({ queryKey: [queryKey] }); },
    });
  }

  function useUpdate(businessId: string) {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: async ({ id, data }: { id: string; data: TUpdate }) => {
        const res = await api.patch<T>(`/businesses/${businessId}${basePath}/${id}`, data);
        return res as T;
      },
      onSuccess: () => { qc.invalidateQueries({ queryKey: [queryKey] }); },
    });
  }

  function useDelete(businessId: string) {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: async (id: string) => {
        await api.delete(`/businesses/${businessId}${basePath}/${id}`);
      },
      onSuccess: () => { qc.invalidateQueries({ queryKey: [queryKey] }); },
    });
  }

  return { useList, useGet, useCreate, useUpdate, useDelete };
}
