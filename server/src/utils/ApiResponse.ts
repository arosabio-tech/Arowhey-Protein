export interface ApiResponsePayload<T> {
  success: true;
  message: string;
  data: T;
}

export function createApiResponse<T>(message: string, data: T): ApiResponsePayload<T> {
  return {
    success: true,
    message,
    data,
  };
}
