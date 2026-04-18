import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { Bot, ArrowRight, Github } from "lucide-react";
import { useState } from "react";

export default function Login() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Mock login delay
    setTimeout(() => {
      navigate('/dashboard');
    }, 1500);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-brand-bg px-4">
      {/* Background gradients */}
      <div 
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
        style={{ background: 'radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 40%)' }}
      >
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md p-[40px] bg-brand-panel border border-brand-border rounded-[16px] shadow-2xl"
      >
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-[20px] font-[800] tracking-[-0.5px] uppercase whitespace-nowrap text-gradient">VOV <span className="text-white">AI</span></span>
          </Link>
        </div>

        <div className="text-center mb-8">
          <h2 className="text-[20px] font-[600] text-brand-text mb-[8px]">Chào mừng trở lại</h2>
          <p className="text-[14px] text-brand-muted">Đăng nhập để kết nối với trợ lý AI của bạn</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-[16px]">
          <div>
            <input 
              type="email" 
              placeholder="Email của bạn" 
              required
              className="w-full px-[12px] py-[12px] bg-[rgba(255,255,255,0.05)] border border-transparent rounded-[8px] text-[14px] text-brand-text placeholder-brand-muted focus:outline-none focus:border-brand-border"
              defaultValue="demo@vov.ai"
            />
          </div>
          <div>
            <input 
              type="password" 
              placeholder="Mật khẩu" 
              required
              className="w-full px-[12px] py-[12px] bg-[rgba(255,255,255,0.05)] border border-transparent rounded-[8px] text-[14px] text-brand-text placeholder-brand-muted focus:outline-none focus:border-brand-border"
              defaultValue="password123"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="group relative w-full flex justify-center py-[10px] px-[24px] border-none rounded-[8px] text-white text-[14px] font-[600] bg-grad hover:opacity-90 transition-all overflow-hidden"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                Đang kết nối...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Đăng nhập
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            )}
            
            {/* Button shine effect */}
            <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-400">
            Chưa có tài khoản?{" "}
            <a href="#" className="font-medium text-purple-400 hover:text-purple-300">
              Đăng ký ngay
            </a>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
