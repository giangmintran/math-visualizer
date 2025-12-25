import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line, Text, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three';

const GeometryCanvas = ({ data, coords }) => {
  if (!coords || !data) return <div className="placeholder">Nhập đề bài để bắt đầu</div>;

  const { top, basePoints, relations } = data;

  // --- HÀM TRỢ GIÚP ---

  // 1. Lấy độ dài cạnh để hiển thị số
  const getEdgeLength = (p1, p2) => {
    // Ưu tiên độ dài cụ thể (SA=a)
    const specific = relations.find(r => 
      r.type === 'LENGTH' && ((r.target === p1 + p2) || (r.target === p2 + p1))
    );
    if (specific) return specific.value;

    // Nếu không, kiểm tra độ dài chung của đáy
    const isBaseEdge = basePoints.includes(p1) && basePoints.includes(p2);
    if (isBaseEdge) {
      const baseRel = relations.find(r => r.type === 'LENGTH' && r.target === 'đáy');
      if (baseRel) return baseRel.value; 
    }
    return null;
  };

  // 2. Tính trung điểm
  const getMidPoint = (p1Coords, p2Coords) => {
    return [
      (p1Coords[0] + p2Coords[0]) / 2,
      (p1Coords[1] + p2Coords[1]) / 2,
      (p1Coords[2] + p2Coords[2]) / 2,
    ];
  };

  // --- TẠO DỮ LIỆU VẼ ---

  // 1. Xác định chân đường vuông góc (để vẽ nét đứt và ký hiệu góc vuông)
  const perpRel = relations.find(r => r.type === 'PERP' && r.line.startsWith(top));
  const footOfPerp = perpRel ? perpRel.line.replace(top, '') : null;

  const edges = [];
  
  // 2. Tạo cạnh đáy
  for (let i = 0; i < basePoints.length; i++) {
    const p1 = basePoints[i];
    const p2 = basePoints[(i + 1) % basePoints.length];
    // Nét đứt nếu nối với chân đường cao
    const isHiddenEdge = footOfPerp && (p1 === footOfPerp || p2 === footOfPerp);
    edges.push({ 
      points: [coords[p1], coords[p2]], 
      dashed: isHiddenEdge,
      val: getEdgeLength(p1, p2) 
    });
  }

  // 3. Tạo cạnh bên
  basePoints.forEach(p => {
    edges.push({ 
      points: [coords[top], coords[p]], 
      dashed: false,
      val: getEdgeLength(top, p)
    });
  });

  // --- TÍNH TOÁN KÝ HIỆU GÓC VUÔNG ---
  const RightAngleMarker = useMemo(() => {
    if (!footOfPerp || !coords[footOfPerp]) return null;

    const fp = coords[footOfPerp];
    const size = 0.5; // Kích thước hộp ký hiệu
    const offset = size / 2;
    
    // Tạo một khối lập phương dạng khung dây nhỏ đặt ngay tại góc
    // Ta dịch chuyển tâm khối cube đi một nửa kích thước để góc của nó trùng với chân đường cao
    const position = [fp[0] + offset, fp[1] + offset, fp[2] + offset];

    return (
      <mesh position={position}>
        <boxGeometry args={[size, size, size]} />
        <meshBasicMaterial color="red" wireframe={true} toneMapped={false} />
      </mesh>
    );
  }, [footOfPerp, coords]);


  return (
    <Canvas camera={{ position: [8, 8, 10], fov: 45 }}>
      <color attach="background" args={['#202020']} />
      <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.8} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="white" />

      {/* --- 1. VẼ KÝ HIỆU GÓC VUÔNG --- */}
      {RightAngleMarker}

      {/* --- 2. VẼ CÁC CẠNH VÀ SỐ ĐO --- */}
      {edges.map((edge, index) => {
        const mid = getMidPoint(edge.points[0], edge.points[1]);
        return (
          <group key={`edge-${index}`}>
            <Line 
              points={edge.points} 
              color={edge.dashed ? "#777" : "#e0e0e0"} 
              lineWidth={edge.dashed ? 1.5 : 2.5} 
              dashed={edge.dashed}
              dashScale={edge.dashed ? 10 : 1}
              dashSize={edge.dashed ? 0.4 : 1}
              gapSize={edge.dashed ? 0.2 : 0}
            />
            {edge.val && (
              <Text 
                position={[mid[0], mid[1] + 0.2, mid[2]]}
                fontSize={0.35} 
                color="#ffd700" // Màu vàng
                outlineWidth={0.03} outlineColor="#000"
                fontWeight="bold"
              >
                {edge.val}
              </Text>
            )}
          </group>
        )
      })}

      {/* --- 3. VẼ CÁC ĐIỂM (TÔ TRÒN) VÀ TÊN ĐIỂM --- */}
      {Object.entries(coords).map(([name, pos]) => (
        <group key={`vertex-${name}`} position={pos}>
          {/* Hình cầu làm điểm */}
          <mesh>
            <sphereGeometry args={[0.05, 16, 16]} /> {/* Bán kính 0.15 */}
            <meshStandardMaterial color={name === top ? "#ff5722" : "#2196f3"} metallic={0.6} roughness={0.2} />
          </mesh>
          
          {/* Tên điểm */}
          <Text 
            position={[0, 0.3, 0]} // Đặt tên nằm trên điểm một chút
            fontSize={0.5} 
            color="white" 
            fontWeight="bold"
            outlineWidth={0.04}
            outlineColor="#000"
          >
            {name}
          </Text>
        </group>
      ))}

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#FF6B6B', '#4ECDC4', '#45B7D1']} labelColor="white" />
      </GizmoHelper>
    </Canvas>
  );
};

export default GeometryCanvas;