/**
 * Kiểm tra tham số tìm kiếm từ điển
 */
export const validateDictSearch = (req, res, next) => {
  const { limit = 50, page = 1, jlpt } = req.query;

  const numLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const numPage = Math.max(Number(page) || 1, 1);

  req.query.limit = numLimit;
  req.query.page = numPage;

  if (jlpt) {
    const validLevels = ['N5', 'N4', 'N3', 'N2', 'N1'];
    if (!validLevels.includes(jlpt.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Cấp độ JLPT không hợp lệ (N5, N4, N3, N2, N1).'
      });
    }
    req.query.jlpt = jlpt.toUpperCase();
  }

  next();
};
