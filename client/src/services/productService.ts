import { apiClient, normalizeApiError } from "@/lib/apiClient";
import {
  ApiSuccessResponse,
  ListProductsParams,
  ListVariantsParams,
  PaginatedProductsData,
  Product,
  ProductVariantsData,
} from "@/types/product";

export async function fetchProducts(
  params: ListProductsParams = {},
): Promise<PaginatedProductsData> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<PaginatedProductsData>>(
      "/products",
      { params },
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<Product>>(
      `/products/${encodeURIComponent(slug)}`,
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function fetchProductVariants(
  slug: string,
  params: ListVariantsParams = {},
): Promise<ProductVariantsData> {
  try {
    const response = await apiClient.get<ApiSuccessResponse<ProductVariantsData>>(
      `/products/${encodeURIComponent(slug)}/variants`,
      { params },
    );
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
