import * as userService from '../services/user.service.js';

export const addXp = async (req, res, next) => {
  try {
    const { amount, reason } = req.body;
    const result = await userService.addXpService(req.user.id, amount, reason);
    return res.json({
      success: true,
      message: `Chúc mừng bạn đã nhận được ${result.message}!`,
      currentXp: result.currentXp,
      streak: result.streak
    });
  } catch (error) {
    next(error);
  }
};

export const getNotebook = async (req, res, next) => {
  try {
    const itemType = req.query.item_type || 'vocab';
    const dueOnly = req.query.due === 'true' || req.query.due === '1';
    const items = await userService.getNotebookService(req.user.id, { itemType, dueOnly });
    return res.json({
      success: true,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

export const saveToNotebook = async (req, res, next) => {
  try {
    const { item_id, item_type, status, notes } = req.body;
    const result = await userService.saveToNotebookService({
      userId: req.user.id,
      itemId: item_id,
      itemType: item_type,
      status,
      notes
    });
    return res.json({
      success: true,
      message: 'Đã lưu vào sổ tay thành công!',
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromNotebook = async (req, res, next) => {
  try {
    await userService.removeFromNotebookService(req.user.id, req.params.id);
    return res.json({
      success: true,
      message: 'Đã xóa khỏi sổ tay học tập.'
    });
  } catch (error) {
    next(error);
  }
};

export const getAchievements = async (req, res, next) => {
  try {
    const achievements = await userService.getAchievementsService(req.user.id);
    return res.json({
      success: true,
      data: achievements
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const updatedUser = await userService.updateProfileService(req.user.id, req.body);
    return res.json({
      success: true,
      message: 'Cập nhật hồ sơ cá nhân thành công!',
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const result = await userService.changePasswordService(req.user.id, req.body);
    return res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req, res, next) => {
  try {
    const stats = await userService.getUserStatsService(req.user.id);
    return res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
