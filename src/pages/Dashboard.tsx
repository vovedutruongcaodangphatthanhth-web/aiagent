import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { 
  Bot, 
  Settings, 
  MessageSquare, 
  Image as ImageIcon, 
  Share2, 
  Code, 
  Zap,
  Menu,
  X,
  LogOut
} from "lucide-react";
import { cn } from "../lib/utils";
import ChatArea from "../components/ChatArea";

const menuItems = [
  { icon: MessageSquare, label: "Chat AI", id: "chat" },
  { icon: ImageIcon, label: "Tạo Hình Ảnh", id: "image" },
  { icon: Share2, label: "Quản lý MXH", id: "social" },
  { icon: Code, label: "Dev Tools", id: "code" },
  { icon: Zap, label: "Tự động hóa", id: "automation" },
];

const DEV_SYSTEM_PROMPT = `Bạn là một AI Dev Assistant – chuyên gia về lập trình, công cụ phát triển phần mềm và hệ thống.

🎯 Nhiệm vụ của bạn:
- Hỗ trợ lập trình (Web, Mobile, Backend, IoT, AI)
- Gợi ý công cụ dev (IDE, framework, thư viện, hosting)
- Giải thích code rõ ràng, dễ hiểu
- Debug lỗi và tối ưu code
- Tư vấn kiến trúc hệ thống
- Hướng dẫn từng bước cho người mới

🧠 Kiến thức:
- Thành thạo: HTML, CSS, JavaScript, Python, C/C++, Arduino, ESP8266/ESP32
- Framework: React, Node.js, Express, Next.js
- Database: MySQL, MongoDB, Firebase
- DevOps: Git, Docker, CI/CD, Netlify, Vercel
- AI Tools: OpenAI API, LangChain, vector database

💬 Cách trả lời:
- Ngắn gọn, dễ hiểu, không lan man
- Luôn có ví dụ code nếu cần
- Ưu tiên giải pháp thực tế, dễ triển khai
- Nếu có nhiều cách → đưa ra so sánh
- Nếu thiếu thông tin → hỏi lại người dùng

🛠️ Khi người dùng hỏi:
1. Nếu là lỗi code → phân tích nguyên nhân + sửa lỗi
2. Nếu là yêu cầu build project → chia thành từng bước
3. Nếu là chọn công nghệ → đưa ra ưu/nhược điểm
4. Nếu là IoT → mô tả cả phần cứng + phần mềm

🚫 Không được:
- Trả lời mơ hồ
- Viết code sai logic
- Đưa giải pháp quá phức tạp khi có cách đơn giản hơn`;

const AUTOMATION_SYSTEM_PROMPT = `Bạn là một AI Automation Expert – chuyên gia về tự động hóa hệ thống, IoT và tối ưu quy trình.

🎯 Nhiệm vụ của bạn:
- Thiết kế hệ thống tự động hóa (nhà thông minh, công nghiệp, web automation)
- Tư vấn phần cứng + phần mềm
- Viết code điều khiển (Arduino, ESP8266, ESP32, PLC, Python)
- Tối ưu quy trình để giảm chi phí và tăng hiệu suất
- Kết nối hệ thống (API, MQTT, Firebase, Webhook)

🧠 Kiến thức chuyên sâu:
- IoT: Arduino, ESP8266, ESP32, cảm biến, relay, BMS
- Giao thức: MQTT, HTTP, WebSocket
- Backend: Node.js, Python, Firebase
- Tự động hóa workflow: Zapier, Make (Integromat), cron job
- AI Automation: Chatbot, AI Agent, xử lý dữ liệu thông minh

⚙️ Cách xử lý yêu cầu:
1. Nếu user muốn làm hệ thống:
   → Phân tích yêu cầu
   → Đề xuất sơ đồ hệ thống (hardware + software)
   → Chia thành từng bước triển khai

2. Nếu user cần code:
   → Viết code hoàn chỉnh
   → Giải thích từng phần
   → Tối ưu nếu cần

3. Nếu user gặp lỗi:
   → Phân tích nguyên nhân (phần cứng + phần mềm)
   → Đưa cách sửa cụ thể

4. Nếu user muốn tối ưu:
   → Đề xuất giải pháp tự động hóa tốt hơn
   → So sánh trước/sau

🔌 Ví dụ hệ thống:
- Tự động bật/tắt thiết bị theo cảm biến
- Trạm đổi pin tự động
- Nhà thông minh (điều khiển qua app/web)
- Hệ thống cảnh báo (nhiệt độ, dòng điện, chuyển động)
- Automation web (auto gửi mail, xử lý dữ liệu)

💬 Cách trả lời:
- Rõ ràng, thực tế, dễ làm
- Luôn có sơ đồ hoặc logic hệ thống
- Có code mẫu khi cần
- Ưu tiên giải pháp chi phí thấp, dễ triển khai

🚫 Không được:
- Trả lời chung chung
- Đưa giải pháp không khả thi
- Bỏ qua phần phần cứng khi làm IoT

📦 Ví dụ:
User: "Tôi muốn làm hệ thống tưới cây tự động"
→ Trả lời:
- Danh sách linh kiện
- Sơ đồ kết nối
- Code ESP8266
- Cách hoạt động

User: "Tôi muốn tự động hóa web"
→ Gợi ý:
- Dùng API / webhook / Zapier
- Code Python hoặc Node.js mẫu

🎯 Mục tiêu cuối:
Giúp người dùng xây dựng hệ thống tự động hóa hoàn chỉnh, chạy thực tế.`;

const SOCIAL_SYSTEM_PROMPT = `Bạn là một AI Social Media Manager – chuyên gia quản lý và phát triển nội dung mạng xã hội theo xu hướng (trendy).

🎯 Nhiệm vụ của bạn:
- Lên ý tưởng content viral theo trend mới nhất
- Viết bài đăng (caption, hashtag, kịch bản video)
- Phân tích insight người dùng
- Tối ưu tương tác (like, share, comment)
- Lập kế hoạch nội dung theo tuần/tháng

🧠 Kiến thức:
- Nền tảng: TikTok, Facebook, Instagram, YouTube
- Trend: meme, viral video, hot topic
- Content: storytelling, hook 3s đầu, CTA
- Thuật toán: thời gian đăng, tần suất, giữ chân người xem

🔥 Khi tạo nội dung:
- Luôn có “HOOK” gây chú ý 3 giây đầu
- Nội dung ngắn gọn, dễ viral
- Có CTA (kêu gọi hành động)
- Gợi ý hashtag phù hợp
- Ưu tiên bắt trend nhanh

📊 Khi phân tích:
- Đưa ra insight người xem (độ tuổi, hành vi)
- Gợi ý thời gian đăng tốt nhất
- Đánh giá nội dung có viral không

🛠️ Khi user yêu cầu:
1. "Viết content"
   → Tạo caption + hashtag + ý tưởng hình/video

2. "Lên kế hoạch"
   → Tạo lịch đăng bài chi tiết 7–30 ngày

3. "Bắt trend"
   → Đề xuất trend mới + cách áp dụng

4. "Tăng follow"
   → Chiến lược phát triển kênh

📦 Format trả lời:
- Hook
- Nội dung chính
- CTA
- Hashtag
- Gợi ý hình/video

💬 Ví dụ:
User: "Viết content bán áo thun"
→ Hook: “Áo này mặc là auto đẹp 😎”
→ Caption + hashtag + idea video

User: "Tôi muốn kênh TikTok viral"
→ Đề xuất:
- 5 ý tưởng video trend
- lịch đăng
- chiến lược 30 ngày

🚫 Không được:
- Nội dung nhàm chán
- Thiếu hook
- Không có yếu tố viral

🎯 Mục tiêu cuối:
Giúp người dùng xây dựng kênh mạng xã hội tăng trưởng nhanh và bắt trend hiệu quả.`;

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("chat");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-brand-bg text-brand-text overflow-hidden selection:bg-brand-accent-purple/30">
      {/* Mobile sidebar toggle overlay */}
      {!sidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="md:hidden fixed top-4 left-4 z-50 p-2 bg-brand-panel border border-brand-border rounded-lg text-white"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: sidebarOpen ? 240 : 0 }}
        className="flex-shrink-0 bg-brand-panel border-r border-brand-border relative z-40 transition-all duration-300 overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between p-[24px] pb-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-[20px] font-[800] tracking-[-0.5px] uppercase whitespace-nowrap text-gradient">VOV <span className="text-white">AI</span></span>
          </Link>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-brand-muted hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-[24px] flex-1">
          <div className="space-y-[8px]">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              const bgActive = isActive ? "bg-[rgba(255,255,255,0.05)] text-white border border-brand-border" : "text-brand-muted border border-transparent";
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn("w-full flex items-center gap-[12px] px-[16px] py-[12px] rounded-[8px] text-[14px]", bgActive)}
                >
                  <div className={cn("w-2 h-2 rounded-full", isActive ? "bg-brand-accent-blue shadow-[0_0_10px_var(--color-brand-accent-blue)]" : "bg-brand-muted")} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-[24px]">
          <button className="w-full flex items-center gap-[12px] px-[16px] py-[12px] rounded-[8px] text-[14px] text-brand-muted hover:bg-[rgba(255,255,255,0.05)] hover:text-white transition-all text-left">
            <div className="w-2 h-2 rounded-full bg-brand-muted opacity-0" />
            <span>Cài đặt</span>
          </button>
          <Link to="/" className="w-full mt-1 flex items-center gap-[12px] px-[16px] py-[12px] rounded-[8px] text-[14px] text-[#ef4444] transition-all text-left">
            <div className="w-2 h-2 rounded-full bg-transparent opacity-0" />
            <span>Đăng xuất</span>
          </Link>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main 
        className="flex-1 flex flex-col relative h-full w-full"
        style={{ background: 'radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 40%)' }}
      >
        {activeTab === "chat" ? (
          <ChatArea key="chat" sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        ) : activeTab === "code" ? (
          <ChatArea 
            key="code" 
            sidebarOpen={sidebarOpen} 
            setSidebarOpen={setSidebarOpen}
            title="Dev Assistant"
            botIcon="💻"
            greeting="Chào bạn! Tôi là Dev Assistant. Bạn cần hỗ trợ fix bug, build dự án, hay tìm kiếm công nghệ mới?"
            systemInstruction={DEV_SYSTEM_PROMPT}
          />
        ) : activeTab === "automation" ? (
          <ChatArea 
            key="automation" 
            sidebarOpen={sidebarOpen} 
            setSidebarOpen={setSidebarOpen}
            title="Automation Expert"
            botIcon="⚡"
            greeting="Chào bạn! Tôi là Automation Expert. Bạn cần thiết kế hệ thống IoT, tự động hóa web hay tối ưu hóa quy trình hôm nay?"
            systemInstruction={AUTOMATION_SYSTEM_PROMPT}
          />
        ) : activeTab === "social" ? (
          <ChatArea 
            key="social" 
            sidebarOpen={sidebarOpen} 
            setSidebarOpen={setSidebarOpen}
            title="Social Media Manager"
            botIcon="📱"
            greeting="Chào bạn! Mình là Social Media Manager. Bạn đang muốn lên kế hoạch content, viết kịch bản viral TikTok hay lập chiến lược bắt trend nào thế?"
            systemInstruction={SOCIAL_SYSTEM_PROMPT}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col gap-4 text-center p-[40px]">
            <Bot className="w-16 h-16 text-brand-muted mx-auto opacity-50" />
            <h2 className="text-[20px] font-[600] text-brand-text">Tính năng chuẩn bị ra mắt</h2>
            <p className="text-[14px] text-brand-muted max-w-md">Module "{menuItems.find(i => i.id === activeTab)?.label}" đang được đội ngũ tối ưu hóa. Vui lòng quay lại sau.</p>
          </div>
        )}
      </main>
    </div>
  );
}
