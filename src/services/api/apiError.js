import { apiErrorSchema } from '@/schemas/apiError.schema';

export class AppApiError extends Error {
  /**
   * @param {{ code: string, message: string, status?: number, details?: Record<string, unknown>, isCanceled?: boolean }} payload
   */
  constructor(payload) {
    super(payload.message);
    this.name = 'AppApiError';
    this.code = payload.code;
    this.status = payload.status;
    this.details = payload.details;
    this.isCanceled = Boolean(payload.isCanceled);
    this.timestamp = new Date().toISOString();
  }
}

const STATUS_MESSAGES = {
  401: { code: 'UNAUTHORIZED', message: 'Phiên làm việc đã hết hạn hoặc chưa đăng nhập.' },
  403: { code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này.' },
  404: { code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu hoặc đường dẫn yêu cầu.' },
  422: { code: 'VALIDATION_ERROR', message: 'Dữ liệu gửi lên không hợp lệ.' },
};

/**
 * Normalize Axios, network, timeout, cancellation, or Zod validation errors.
 * @param {unknown} error
 * @returns {AppApiError}
 */
export function normalizeApiError(error) {
  if (error instanceof AppApiError) {
    return error;
  }

  if (error && typeof error === 'object') {
    if (
      error.code === 'ERR_CANCELED' ||
      error.name === 'CanceledError' ||
      error.name === 'AbortError'
    ) {
      return new AppApiError({
        code: 'REQUEST_CANCELED',
        message: 'Yêu cầu đã bị hủy.',
        isCanceled: true,
      });
    }

    if (error.code === 'ECONNABORTED') {
      return new AppApiError({
        code: 'REQUEST_TIMEOUT',
        message: 'Hết thời gian chờ phản hồi từ máy chủ.',
        status: 408,
      });
    }

    if (error.response) {
      const status = error.response.status;
      const serverData = error.response.data;
      const parsedServer = apiErrorSchema.safeParse(serverData);
      if (parsedServer.success) {
        return new AppApiError({
          ...parsedServer.data,
          status: parsedServer.data.status || status,
        });
      }

      const mapped = STATUS_MESSAGES[status];
      if (mapped) {
        return new AppApiError({ ...mapped, status });
      }

      return new AppApiError({
        code: status >= 500 ? 'SERVER_ERROR' : 'HTTP_ERROR',
        message:
          status >= 500
            ? 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau.'
            : 'Yêu cầu không thành công.',
        status,
      });
    }

    if (error.request) {
      return new AppApiError({
        code: 'NETWORK_ERROR',
        message: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng.',
      });
    }
  }

  return new AppApiError({
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định.',
  });
}
