/**
 * Middleware bắt lỗi tập trung cho toàn bộ ứng dụng Express
 */
export const errorHandler = (err, req, res, next) => {
  console.error('🔥 [Error Middleware]:', err);

  const isDuplicate = err.code === '23505' || err.code === 'ER_DUP_ENTRY';
  const statusCode = err.statusCode || (isDuplicate ? 409 : 500);
  const message = isDuplicate
    ? 'Dữ liệu đã tồn tại (trùng tên, email hoặc Kanji).'
    : statusCode >= 500
      ? 'Không thể xử lý dữ liệu Supabase. Kiểm tra máy chủ và cơ sở dữ liệu.'
      : err.message;

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

/**
 * Middleware xử lý route không tồn tại (404)
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy tài nguyên: ${req.method} ${req.originalUrl}`
  });
};
