import * as adminService from '../services/admin.service.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const stats = await adminService.getAdminStatsService();
    return res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const createVocabulary = async (req, res, next) => {
  try {
    const result = await adminService.createVocabularyService(req.body);
    return res.status(201).json({
      success: true,
      message: 'Đã thêm từ vựng mới vào kho dữ liệu!',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const bulkImportVocabulary = async (req, res, next) => {
  try {
    const { items, skipDuplicates = true } = req.body || {};
    const result = await adminService.bulkImportVocabularyService(items, { skipDuplicates });
    return res.status(201).json({
      success: true,
      message: `Nhập file hoàn tất: thêm ${result.inserted}, bỏ qua ${result.skipped}, lỗi ${result.failed}.`,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const updateVocabulary = async (req, res, next) => {
  try {
    await adminService.updateVocabularyService(req.params.id, req.body);
    return res.json({
      success: true,
      message: 'Đã cập nhật thông tin từ vựng thành công!'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteVocabulary = async (req, res, next) => {
  try {
    await adminService.deleteVocabularyService(req.params.id);
    return res.json({
      success: true,
      message: 'Đã xóa từ vựng khỏi hệ thống!'
    });
  } catch (error) {
    next(error);
  }
};

export const createKanji = async (req, res, next) => {
  try {
    const result = await adminService.createKanjiService(req.body);
    return res.status(201).json({
      success: true,
      message: 'Đã thêm chữ Hán tự mới!',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const bulkImportKanji = async (req, res, next) => {
  try {
    const { items, skipDuplicates = true } = req.body || {};
    const result = await adminService.bulkImportKanjiService(items, { skipDuplicates });
    return res.status(201).json({
      success: true,
      message: `Nhập file Kanji hoàn tất: thêm ${result.inserted}, bỏ qua ${result.skipped}, lỗi ${result.failed}.`,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const updateKanji = async (req, res, next) => {
  try {
    await adminService.updateKanjiService(req.params.id, req.body);
    return res.json({
      success: true,
      message: 'Đã cập nhật Kanji thành công!'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteKanji = async (req, res, next) => {
  try {
    await adminService.deleteKanjiService(req.params.id);
    return res.json({
      success: true,
      message: 'Đã xóa chữ Hán tự khỏi hệ thống!'
    });
  } catch (error) {
    next(error);
  }
};

// Quản trị học viên
export const getAdminUsers = async (req, res, next) => {
  try {
    const { q, role, jlpt } = req.query;
    const users = await adminService.getAdminUsersService({ q, role, jlpt });
    return res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminUser = async (req, res, next) => {
  try {
    const updated = await adminService.updateAdminUserService(req.params.id, req.body, req.user.id);
    return res.json({
      success: true,
      message: 'Đã cập nhật thông tin học viên!',
      data: updated
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAdminUser = async (req, res, next) => {
  try {
    await adminService.deleteAdminUserService(req.params.id, req.user.id);
    return res.json({
      success: true,
      message: 'Đã xóa tài khoản học viên khỏi hệ thống!'
    });
  } catch (error) {
    next(error);
  }
};
