export interface ApiRequest {
  query: Record<string, string | string[] | undefined>;
  body?: any;
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (data: any) => ApiResponse;
  setHeader: (name: string, value: string) => ApiResponse;
  end: (data?: any) => void;
}
