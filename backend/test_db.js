import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testConn = async () => {
  if (!process.env.MONGO_URI) {
    console.error("❌ ERROR: MONGO_URI is not defined in .env");
    process.exit(1);
  }

  console.log("Testing connection to:", process.env.MONGO_URI.replace(/:([^@]+)@/, ':****@'));
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ SUCCESS: Connected to MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("❌ FAILED:", err.message);
    if (err.message.includes('bad auth')) {
      console.log("\n👉 LỜI KHUYÊN: Lỗi 'bad auth' nghĩa là Sai Tên đăng nhập hoặc Mật khẩu.");
      console.log("1. Kiểm tra lại Username (thuanln23ite_db_user) và Password trong file .env.");
      console.log("2. Đảm bảo bạn đã cấp quyền 'Read and Write to any database' cho user này trong MongoDB Atlas.");
      console.log("3. Kiểm tra xem mật khẩu có chứa ký tự đặc biệt như @, #, $... không? (Nếu có thì phải mã hóa URL).");
    }
    process.exit(1);
  }
};

testConn();
