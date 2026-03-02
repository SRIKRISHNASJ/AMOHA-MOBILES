import apiClient from '@/lib/api-client';
import type { ApiResponse, Product, ProductsResponse, TableFilters } from '@/types';
import { buildQueryString } from '@/lib/utils';

export const productService = {
  getAll: async (filters: Partial<TableFilters> = {}): Promise<ProductsResponse> => {
    const { data } = await apiClient.get<ApiResponse<ProductsResponse>>(
      `/admin/products?${buildQueryString(filters)}`,
    );
    return data.data;
  },
  getById: async (id: string): Promise<Product> => {
    const { data } = await apiClient.get<ApiResponse<Product>>(`/admin/products/${id}`);
    return data.data;
  },
  create: async (formData: FormData): Promise<Product> => {
    const { data } = await apiClient.post<ApiResponse<Product>>('/admin/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  update: async (id: string, formData: FormData): Promise<Product> => {
    const { data } = await apiClient.put<ApiResponse<Product>>(`/admin/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/products/${id}`);
  },
  updateStock: async (id: string, stock: number): Promise<Product> => {
    const { data } = await apiClient.patch<ApiResponse<Product>>(`/admin/products/${id}/stock`, { stock });
    return data.data;
  },
};
