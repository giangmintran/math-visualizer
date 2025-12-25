import React, { useState, useEffect } from 'react'; // Bổ sung useState và useEffect
import ControlPanel from './components/ControlPanel';
import GeometryCanvas from './components/GeometryCanvas';
import { parseGeometryText } from './utils/parser';
import { calculateCoordinates } from './utils/engine';

function App() {
  const [text, setText] = useState(
    "Cho hình chóp S.ABCD.\nĐáy ABCD là hình vuông cạnh bằng 4.\nSA vuông góc với (ABCD).\nSA bằng 6.\nM là trung điểm của AB."
  );
  
  const [sceneData, setSceneData] = useState({ data: null, coords: null });

  // Hàm xử lý chính: Chuyển văn bản thành dữ liệu hình học và tọa độ
  const handleProcess = () => {
    if (!text.trim()) return;
    
    const parsed = parseGeometryText(text);
    const coords = calculateCoordinates(parsed);
    
    // Lưu cả dữ liệu đã parse (để lấy các quan hệ LENGTH) và tọa độ
    setSceneData({ data: parsed, coords });
  };

  // Tự động vẽ hình lần đầu tiên khi ứng dụng khởi chạy
  useEffect(() => {
    handleProcess();
  }, []);

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      width: '100vw', 
      overflow: 'hidden',
      backgroundColor: '#1a1a1a' // Màu nền đồng nhất
    }}>
      {/* Cột trái: Nhập liệu */}
      <ControlPanel 
        text={text} 
        setText={setText} 
        onDraw={handleProcess} 
      />
      
      {/* Cột phải: Hiển thị 3D */}
      <div style={{ 
        flex: 1, 
        position: 'relative',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Thanh trạng thái nhỏ phía trên Canvas */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          zIndex: 10,
          color: '#61dafb',
          fontSize: '12px',
          pointerEvents: 'none'
        }}>
          {sceneData.data?.type ? `Đang hiển thị: ${sceneData.data.type}` : 'Chưa có dữ liệu'}
        </div>

        <GeometryCanvas 
          data={sceneData.data} 
          coords={sceneData.coords} 
        />
      </div>
    </div>
  );
}

export default App;