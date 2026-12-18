import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { JLPTLevel } from '../../types';
import { X, Mail, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  initialTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  initialTab = 'login',
}) => {
  const { 
    isAuthModalOpen, 
    authModalTab, 
    closeAuthModal, 
    login, 
    register 
  } = useAuth();
  const { showToast } = useToast();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isAuthModalOpen;
  const handleClose = propOnClose || closeAuthModal;

  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [jlptLevel, setJlptLevel] = useState<JLPTLevel>('N5');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && authModalTab) {
      setTab(authModalTab);
    }
  }, [isOpen, authModalTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (tab === 'login') {
        const res = await login(emailOrUsername, password);
        if (res.success) {
          showToast(`Chào mừng bạn quay trở lại, ${res.user?.username || 'Học viên'}! 🌸`, 'success');
          setPassword('');handleClose();
        } else {
          showToast(res.message || 'Tên đăng nhập hoặc mật khẩu không chính xác!', 'error');
        }
      } else {
        if (!username.trim()) {
          showToast('Vui lòng nhập tên hiển thị!', 'info');
          setLoading(false);
          return;
        }
        const res = await register(username, email, password, jlptLevel);
        if (res.success) {
          showToast(res.message || 'Đăng ký tài khoản thành công! 🎉', 'success');
          setPassword('');handleClose();
        } else {
          showToast(res.message || 'Đăng ký thất bại hoặc tài khoản đã tồn tại!', 'error');
        }
      }
    } catch {
      showToast('Đã xảy ra lỗi kết nối đến máy chủ!', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className="nq-auth-modal bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-100 relative">
        {/* Header background */}
        <div className="nq-auth-cover p-6 relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/20 transition-colors"
          >
            <X size={20} />
          </button>
          <div className="flex items-center gap-3">
            <span className="nq-logo">
              日
            </span>
            <div>
              <h3 className="text-xl font-extrabold tracking-tight">Nihongo Quest</h3>
              <p className="text-xs text-red-100 font-medium">Học tiếng Nhật</p>
            </div>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-100 bg-slate-50/50">
          <button
            onClick={() => setTab('login')}
            className={`flex-1 py-3.5 text-sm font-bold border-b-2 transition-all ${
              tab === 'login'
                ? 'border-red-600 text-red-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => setTab('register')}
            className={`flex-1 py-3.5 text-sm font-bold border-b-2 transition-all ${
              tab === 'register'
                ? 'border-red-600 text-red-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Đăng ký tài khoản
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {tab === 'login' ? (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tài khoản hoặc Email
              </label>
              <div className="relative">
                <UserIcon size={18} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="Tên đăng nhập hoặc email"
                  className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition"
                />
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Tên hiển thị / Nickname
                </label>
                <div className="relative">
                  <UserIcon size={18} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ví dụ: Tanaka Ken"
                    className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Địa chỉ Email
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mật khẩu
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-3 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {tab === 'register' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Trình độ mục tiêu ban đầu
              </label>
              <select
                value={jlptLevel}
                onChange={(e) => setJlptLevel(e.target.value as JLPTLevel)}
                className="w-full py-2.5 px-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 bg-white"
              >
                <option value="N5">JLPT N5 (Nhập môn - Sơ cấp)</option>
                <option value="N4">JLPT N4 (Sơ trung cấp)</option>
                <option value="N3">JLPT N3 (Trung cấp)</option>
                <option value="N2">JLPT N2 (Trung cao cấp)</option>
                <option value="N1">JLPT N1 (Cao cấp / Nâng cao)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-red-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Đang xử lý...</span>
            ) : tab === 'login' ? (
              <span>Đăng nhập ngay</span>
            ) : (
              <span>Tạo tài khoản</span>
            )}
          </button>

          <p className="text-xs text-slate-500 text-center">Tài khoản được xác thực và lưu trong MySQL.</p>
        </form>
      </div>
    </div>
  );
};
