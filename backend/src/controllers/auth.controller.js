import * as authService from '../services/auth.service.js';

export const register = async (req, res, next) => {
  try {
    const result = await authService.registerUser(req.body);
    return res.status(201).json({
      success: true,
      message: 'Đăng ký tài khoản Nihongo Quest thành công!',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    return res.json({
      success: true,
      message: 'Đăng nhập thành công! Chào mừng bạn quay trở lại.',
      ...result
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMeProfile(req.user.id);
    return res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};
