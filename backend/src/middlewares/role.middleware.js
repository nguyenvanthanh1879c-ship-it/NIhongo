/**
 * Middleware phân quyền theo vai trò người dùng (RBAC)
 */
export const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Yêu cầu xác thực tài khoản.'
      });
    }

    if (req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Từ chối truy cập. Chức năng yêu cầu quyền [${role}].`
      });
    }

    next();
  };
};

export const requireAdmin = requireRole('admin');
