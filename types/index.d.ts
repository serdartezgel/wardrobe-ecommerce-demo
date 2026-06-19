declare global {
  type ActionResponse<T = null> = { success: true; data: T } | ErrorResponse;

  type ErrorResponse = {
    success: false;
    error: {
      message: string;
      details?: Record<string, string[]>;
    };
    status?: number;
  };
}

export {};
