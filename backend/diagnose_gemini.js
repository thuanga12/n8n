import dotenv from "dotenv";
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY?.trim();

async function checkApiKey() {
  if (!API_KEY) {
    console.error("❌ Không tìm thấy GEMINI_API_KEY trong file .env");
    return;
  }

  console.log(`🔍 Đang kiểm tra API Key (Độ dài: ${API_KEY.length})...`);
  
  try {
    // 1. Thử gọi API để liệt kê các model khả dụng
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    if (response.ok) {
      console.log("✅ API Key HỢP LỆ!");
      console.log("Danh sách các model bạn có quyền truy cập:");
      const models = data.models || [];
      models.forEach(m => console.log(` - ${m.name.replace('models/', '')}`));
      
      if (models.length === 0) {
        console.warn("⚠️ API Key hợp lệ nhưng không thấy model nào khả dụng. Hãy kiểm tra Google AI Studio.");
      }
    } else {
      console.error("❌ API Key KHÔNG HỢP LỆ hoặc gặp lỗi:");
      console.error(JSON.stringify(data, null, 2));
      
      if (data.error?.message?.includes("API key not valid")) {
        console.error("👉 Lời khuyên: Hãy kiểm tra lại xem bạn đã copy đủ mã key chưa, hoặc key có bị thừa khoảng trắng không.");
      }
    }
  } catch (error) {
    console.error("❌ Lỗi kết nối khi kiểm tra API:", error.message);
  }
}

checkApiKey();
