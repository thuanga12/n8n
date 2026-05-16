import { Radar } from 'react-chartjs-2'; // Sử dụng thư viện Chart.js cho biểu đồ Radar
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';

// Đăng ký các thành phần cần thiết của Chart.js
ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

// ==========================================
// COMPONENT BIỂU ĐỒ MẠNG NHỆN (COMPETITOR RADAR)
// Dùng để vẽ so sánh các chỉ số giữa Highlands và đối thủ
// ==========================================
const CompetitorRadar = ({ competitors }) => {
  // 1. Cấu hình dữ liệu cho biểu đồ
  const data = {
    // Các trục của mạng nhện
    labels: ['Dịch vụ', 'Sản phẩm', 'Không gian (Vibe)', 'Tỉ lệ Tích cực'],
    
    // Lặp qua danh sách các thương hiệu để tạo từng vùng màu trên biểu đồ
    datasets: competitors.map((brand, index) => ({
      label: brand.brand_name, // Tên thương hiệu hiển thị trong chú thích
      data: [
        brand.service_score, 
        brand.product_score, 
        brand.vibe_score, 
        brand.positive_rate * 10 // Nhân 10 để đưa tỷ lệ 0-1 về thang điểm 10 cho đồng bộ
      ],
      // Màu nền: Highlands (index 0) sẽ có màu đỏ nhạt, đối thủ có màu xanh nhạt
      backgroundColor: index === 0 ? 'rgba(191, 30, 46, 0.2)' : 'rgba(54, 162, 235, 0.2)',
      // Màu đường viền: Highlands màu đỏ thương hiệu, đối thủ màu xanh
      borderColor: index === 0 ? '#BF1E2E' : '#36A2EB', 
    }))
  };

  // Trả về component biểu đồ Radar từ thư viện react-chartjs-2
  return <Radar data={data} />;
};

export default CompetitorRadar;