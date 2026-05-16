import User from '../models/User.js'; // Model User để truy vấn DB
import bcrypt from 'bcryptjs'; // Thư viện dùng để mã hóa (hash) mật khẩu
import jwt from 'jsonwebtoken'; // Thư viện dùng để tạo Token xác thực
import { v2 as cloudinary } from 'cloudinary'; // Thư viện để upload ảnh lên Cloudinary

// ==========================================
// 1. CHỨC NĂNG ĐĂNG KÝ TÀI KHOẢN (REGISTER)
// ==========================================
export const register = async (req, res) => {
  try {
    // Lấy thông tin từ request body do client gửi lên
    const { username, email, password, role } = req.body;
    
    // Kiểm tra xem email này đã được sử dụng để đăng ký chưa
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "Email đã tồn tại" });

    // Tạo 'salt' (chuỗi ngẫu nhiên) để tăng cường độ khó cho mật khẩu
    const salt = await bcrypt.genSalt(10);
    // Mã hóa mật khẩu cùng với salt
    const hashedPassword = await bcrypt.hash(password, salt);

    // Khởi tạo đối tượng User mới với mật khẩu đã mã hóa
    const newUser = new User({ username, email, password: hashedPassword, role });
    // Lưu vào database
    await newUser.save();
    
    // Trả về kết quả thành công (HTTP 201 Created)
    res.status(201).json({ message: "Đăng ký thành công!" });
  } catch (err) {
    // Nếu có lỗi thì trả về HTTP 500 (Lỗi server)
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// 2. CHỨC NĂNG ĐĂNG NHẬP (LOGIN)
// ==========================================
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Tìm user theo email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Email không tồn tại!" });

    // So sánh mật khẩu người dùng nhập vào với mật khẩu đã băm trong DB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Mật khẩu sai!" });

    // Nếu đúng, tiến hành tạo chuỗi JWT Token
    // Payload gồm ID và Role. Token có hạn 1 ngày.
    const token = jwt.sign(
      { id: user._id, role: user.role }, 
      process.env.JWT_SECRET || 'vku_secret_key', 
      { expiresIn: '1d' }
    );

    // Trả về token và thông tin cơ bản để client lưu trữ (localStorage)
    res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// 3. MIDDLEWARE PHÂN QUYỀN (AUTHORIZATION)
// ==========================================
// Dùng để kiểm tra xem role của user có nằm trong danh sách được phép không
export const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user được tạo ra từ middleware verifyToken (kiểm tra token có hợp lệ không)
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Quyền hạn '${req.user.role}' không được phép thực hiện hành động này!` 
      });
    }
    // Nếu hợp lệ, cho phép đi tiếp tới controller chính
    next();
  };
};

// ==========================================
// 4. LẤY DANH SÁCH TẤT CẢ USER (DÀNH CHO ADMIN)
// ==========================================
export const getAllUsers = async (req, res) => {
  try {
    // Tìm tất cả user, nhưng loại bỏ trường password (".select('-password')") để bảo mật
    const users = await User.find().select("-password"); 
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// 5. CẬP NHẬT QUYỀN (ROLE) CHO USER
// ==========================================
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params; // Lấy ID từ URL
    const { role } = req.body; // Lấy Role mới từ body
    // Tìm user theo ID và cập nhật role. {new: true} để trả về document sau khi cập nhật
    const user = await User.findByIdAndUpdate(id, { role }, { new: true });
    res.json({ message: "Cập nhật quyền thành công", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// 6. XÓA TÀI KHOẢN USER
// ==========================================
export const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Đã xóa tài khoản" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// 7. ADMIN CẬP NHẬT TOÀN BỘ THÔNG TIN USER
// ==========================================
export const adminUpdateUser = async (req, res) => {
  try {
    const { id } = req.params; // ID của user cần sửa
    const { username, role, password } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });

    // Cập nhật các trường thông tin nếu có gửi lên
    if (username) user.username = username;
    if (role) user.role = role;
    
    // Nếu Admin quyết định đổi mật khẩu cho user này
    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();
    res.json({ message: "Đã cập nhật thông tin người dùng thành công!", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ==========================================
// CẤU HÌNH CLOUDINARY (LƯU TRỮ ẢNH)
// ==========================================
cloudinary.config({ 
  cloud_name: 'dupecsa75',          
  api_key: '889881134375954',       
  api_secret: '-JpI08iBsLOPdY5be5mHHEPQu8c' 
});

// ==========================================
// 8. CẬP NHẬT THÔNG TIN CÁ NHÂN (PROFILE CỦA CHÍNH USER)
// ==========================================
export const updateProfile = async (req, res) => {
  try {
    const { username, password, avatar } = req.body;
    
    // Lưu ý: req.user.id lấy từ middleware verifyToken nên rất an toàn, không sợ bị giả mạo ID
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User không tồn tại" });

    // 1. Xử lý Upload ảnh lên Cloudinary
    // Kiểm tra xem avatar có phải là chuỗi base64 không
    if (avatar && avatar.startsWith('data:image')) {
      // Đẩy ảnh lên cloudinary vào thư mục 'highlands_avatars'
      const uploadResponse = await cloudinary.uploader.upload(avatar, {
        folder: 'highlands_avatars',
      });
      // Lưu lại link ảnh (secure_url) do Cloudinary trả về
      user.avatar = uploadResponse.secure_url; 
    }

    // 2. Cập nhật Username
    if (username) user.username = username;

    // 3. Cập nhật Password (nếu người dùng có nhập mật khẩu mới)
    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();

    // 4. Trả về data sạch (không chứa hash password) cho Frontend để lưu vào localStorage
    res.json({ 
      message: "Cập nhật thành công!", 
      user: { 
        id: user._id, 
        username: user.username, 
        avatar: user.avatar, 
        role: user.role,
        email: user.email
      } 
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    res.status(500).json({ error: err.message });
  }
};