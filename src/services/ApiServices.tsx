import axios, { AxiosResponse, AxiosError } from "axios";
import Cookies from "js-cookie";
import * as API from "../constants/api";

interface ApiErrorResponse {
  message?: string;
}

const handleResponse = (response: AxiosResponse<any>): any => {
  if (!response || !response.data) {
    throw new Error("Invalid response data");
  }
  return response.data;
};

const handleError = (error: AxiosError): Promise<string> => {
  const errorMessage =
    (error.response?.data as ApiErrorResponse)?.message ||
    "Something went wrong";
  return Promise.reject(errorMessage);
};

const apiCall = async (
  method: "get" | "post" | "put" | "delete",
  url: string,
  data?: any,
  headers?: Record<string, string | number | null | (string | number)[]>
): Promise<any> => {
  const token = Cookies.get("access_token") || null;

  console.log(headers);
  const finalHeaders = {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "Bearer null",
    ...headers,
  };

  const config: any = {
    method,
    url: `${url}`,
    data,
    headers: finalHeaders,
  };

  if (url === API.GENERATE_QR_API) {
    config.responseType = "blob";
  }

  try {
    const response = await axios(config);
    return handleResponse(response);
  } catch (error) {
    return handleError(error as AxiosError);
  }
};

export const apiGet = (
  url: string,
  headers?: Record<string, string | number | null | (string | number)[]>,
): Promise<any> => apiCall("get", url, undefined, headers);

export const apiPost = (
  url: string,
  data: any,
  headers?: Record<string, string | null>
): Promise<any> => apiCall("post", url, data, headers);
export const apiPut = (
  url: string,
  data: any,
  headers?: Record<string, string | null>
): Promise<any> => apiCall("put", url, data, headers);
export const apiDelete = (
  url: string,
  headers?: Record<string, string | null>
): Promise<any> => apiCall("delete", url, undefined, headers);
