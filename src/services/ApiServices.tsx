// import axios, { AxiosResponse, AxiosError } from 'axios';
// import * as API from "../constants/Api";

// interface ApiErrorResponse {
//   message?: string;
// }

// const API_BASE_URL = API.BASE_URL;

// const handleResponse = (response: AxiosResponse<any>): any => {
//   if (!response || !response.data) {
//     throw new Error("Invalid response data");
//   }
//   return response.data;
// };

// const handleError = (error: AxiosError): Promise<string> => {
//   const errorMessage = (error.response?.data as ApiErrorResponse)?.message || 'Something went wrong';
//   return Promise.reject(errorMessage);
// };

// const apiCall = async (
//   method: 'get' | 'post' | 'put' | 'delete',
//   url: string,
//   data?: any,
//   headers?: Record<string, string>
// ): Promise<any> => {
//   try {
//     const response = await axios({
//       method,
//       url: `${API_BASE_URL}${url}`,
//       data,
//       headers: {
//         'Content-Type': 'application/json',
//         ...headers,
//       },
//     });
//     return handleResponse(response);
//   } catch (error) {
//     return handleError(error as AxiosError);
//   }
// };

// export const apiGet = (url: string, headers?: Record<string, string>): Promise<any> => apiCall('get', url, undefined, headers);
// export const apiPost = (url: string, data: any, headers?: Record<string, string>): Promise<any> => apiCall('post', url, data, headers);
// export const apiPut = (url: string, data: any, headers?: Record<string, string>): Promise<any> => apiCall('put', url, data, headers);
// export const apiDelete = (url: string, headers?: Record<string, string>): Promise<any> => apiCall('delete', url, undefined, headers);

import axios, { AxiosResponse, AxiosError } from "axios";
import * as API from "../constants/Api";
import Cookies from "js-cookie";

interface ApiErrorResponse {
  message?: string;
}

const API_BASE_URL = API.BASE_URL;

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
  headers?: Record<string, string>
): Promise<any> => {
  const token = Cookies.get("access_token") || null;

  const finalHeaders = {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "Bearer null",
    ...headers,
  };

  try {
    const response = await axios({
      method,
      url: `${url}`,
      data,
      headers: finalHeaders,
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error as AxiosError);
  }
};

export const apiGet = (
  url: string,
  headers?: Record<string, string>
): Promise<any> => apiCall("get", url, undefined, headers);
export const apiPost = (
  url: string,
  data: any,
  headers?: Record<string, string>
): Promise<any> => apiCall("post", url, data, headers);
export const apiPut = (
  url: string,
  data: any,
  headers?: Record<string, string>
): Promise<any> => apiCall("put", url, data, headers);
export const apiDelete = (
  url: string,
  headers?: Record<string, string>
): Promise<any> => apiCall("delete", url, undefined, headers);
