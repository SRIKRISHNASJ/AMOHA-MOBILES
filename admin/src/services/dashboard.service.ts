import apiClient from '@/lib/api-client';
import type { ApiResponse, DashboardStats, RevenueData, TopProduct, RecentOrder } from '@/types';

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const { data } = await apiClient.get<ApiResponse<DashboardStats>>('/admin/dashboard/stats');
    return data.data;
  },
  getRevenueChart: async (period = '12months'): Promise<RevenueData[]> => {
    const { data } = await apiClient.get<ApiResponse<RevenueData[]>>(
      `/admin/dashboard/revenue?period=${period}`,
    );
    return data.data;
  },
  getTopProducts: async (): Promise<TopProduct[]> => {
    const { data } = await apiClient.get<ApiResponse<TopProduct[]>>('/admin/dashboard/top-products');
    return data.data;
  },
  getRecentOrders: async (): Promise<RecentOrder[]> => {
    const { data } = await apiClient.get<ApiResponse<RecentOrder[]>>('/admin/dashboard/recent-orders');
    return data.data;
  },
};
