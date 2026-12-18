/**
 * Kiểm tra tính hợp lệ dữ liệu đăng ký / đăng nhập
 */
export const validateRegister = (req, res, next) => {
  const { username, email, password } = req.body;
  const errors = [];
  if (req.body.jlpt_level !== undefined && !['N5','N4','N3','N2','N1'].includes(req.body.jlpt_level)) errors.push('Cấp độ JLPT không hợp lệ.');

  if (!username || typeof username !== 'string' || (username.trim().length < 3 || username.trim().length > 50)) {
    errors.push('Tên đăng nhập phải có từ 3 đến 50 ký tự.');
  }

  if (!email || typeof email !== 'string') {
    errors.push('Vui lòng cung cấp địa chỉ email.');
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if ((!emailRegex.test(email.trim()) || email.trim().length>100)) {
      errors.push('Địa chỉ email không đúng định dạng.');
    }
  }

  if (!password || typeof password !== 'string' || (password.length < 6 || Buffer.byteLength(password)>72)) {
    errors.push('Mật khẩu phải có tối thiểu 6 ký tự và tối đa 72 byte.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors.join(' '),
      errors
    });
  }

  req.body.username = username.trim();
  req.body.email = email.trim().toLowerCase();
  next();
};

export const validateLogin = (req, res, next) => {
  const { username, email, emailOrUsername, password } = req.body;
  const identifier = emailOrUsername || username || email;

  if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập tên đăng nhập hoặc email.'
    });
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập mật khẩu.'
    });
  }

  next();
};
