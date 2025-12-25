import React, { useMemo, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line, Text, GizmoHelper, GizmoViewport } from '@react-three/drei';
import * as THREE from 'three'; // Import THREE để dùng hằng số MOUSE

const GeometryCanvas = ({ data, coords }) => {
  // -----------------------------------------------------------
  // 1. KHAI BÁO HOOKS (Luôn nằm trên cùng)
  // -----------------------------------------------------------
  
  const [selectedPoints, setSelectedPoints] = useState([]);
  const [customEdges, setCustomEdges] = useState([]);

  // Reset khi đề bài thay đổi
  useEffect(() => {
    setCustomEdges([]);
    setSelectedPoints([]);
  }, [data?.type]);

  // useMemo tính toán ký hiệu góc vuông
  const RightAngleMarker = useMemo(() => {
    if (!data || !coords || !data.top) return null;

    const { relations, top } = data;
    const perpRel = relations.find(r => r.type === 'PERP' && r.line.startsWith(top));
    const footOfPerp = perpRel ? perpRel.line.replace(top, '') : null;

    if (!footOfPerp || !coords[footOfPerp]) return null;

    const fp = coords[footOfPerp];
    const size = 0.5;
    const offset = size / 2;
    const position = [fp[0] + offset, fp[1] + offset, fp[2] + offset];

    return (
      <mesh position={position}>
        <boxGeometry args={[size, size, size]} />
        <meshBasicMaterial color="red" wireframe={true} toneMapped={false} />
      </mesh>
    );
  }, [data, coords]);

  // -----------------------------------------------------------
  // 2. CHECK DỮ LIỆU & RETURN
  // -----------------------------------------------------------
  if (!coords || !data) return <div className="placeholder">Nhập đề bài để bắt đầu</div>;

  const { top, basePoints, relations } = data;

  // -----------------------------------------------------------
  // 3. LOGIC TÍNH TOÁN
  // -----------------------------------------------------------

  const getEdgeLength = (p1, p2) => {
    const specific = relations.find(r => 
      r.type === 'LENGTH' && ((r.target === p1 + p2) || (r.target === p2 + p1))
    );
    if (specific) return specific.value;
    const isBaseEdge = basePoints.includes(p1) && basePoints.includes(p2);
    if (isBaseEdge) {
      const baseRel = relations.find(r => r.type === 'LENGTH' && r.target === 'đáy');
      if (baseRel) return baseRel.value; 
    }
    return null;
  };

  const getMidPoint = (p1Coords, p2Coords) => {
    return [
      (p1Coords[0] + p2Coords[0]) / 2,
      (p1Coords[1] + p2Coords[1]) / 2,
      (p1Coords[2] + p2Coords[2]) / 2,
    ];
  };

  const handlePointClick = (pointName, event) => {
    event.stopPropagation();
    if (selectedPoints.includes(pointName)) {
      setSelectedPoints(prev => prev.filter(p => p !== pointName));
      return;
    }
    const newSelection = [...selectedPoints, pointName];
    if (newSelection.length === 2) {
      const [p1, p2] = newSelection;
      const exists = customEdges.some(edge => 
        (edge[0] === p1 && edge[1] === p2) || (edge[0] === p2 && edge[1] === p1)
      );
      if (!exists) setCustomEdges(prev => [...prev, [p1, p2]]);
      setSelectedPoints([]);
    } else {
      setSelectedPoints(newSelection);
    }
  };

  // Tạo danh sách cạnh (Gốc + Tự vẽ)
  const perpRel = relations.find(r => r.type === 'PERP' && r.line.startsWith(top));
  const footOfPerp = perpRel ? perpRel.line.replace(top, '') : null;
  const edges = [];
  
  // Cạnh đáy
  for (let i = 0; i < basePoints.length; i++) {
    const p1 = basePoints[i];
    const p2 = basePoints[(i + 1) % basePoints.length];
    const isHiddenEdge = footOfPerp && (p1 === footOfPerp || p2 === footOfPerp);
    edges.push({ 
      points: [coords[p1], coords[p2]], 
      dashed: isHiddenEdge,
      val: getEdgeLength(p1, p2),
      isCustom: false
    });
  }
  // Cạnh bên
  basePoints.forEach(p => {
    edges.push({ 
      points: [coords[top], coords[p]], 
      dashed: false,
      val: getEdgeLength(top, p),
      isCustom: false
    });
  });
  // Cạnh tự vẽ
  customEdges.forEach(([p1, p2]) => {
    if (coords[p1] && coords[p2]) {
      edges.push({
        points: [coords[p1], coords[p2]],
        dashed: false, val: null, isCustom: true, id: `${p1}-${p2}`
      });
    }
  });

  return (
    <Canvas camera={{ position: [8, 8, 10], fov: 45 }}>
      <color attach="background" args={['#202020']} />
      
      {/* --- CẬP NHẬT ORBIT CONTROLS --- 
        enablePan: Cho phép kéo
        mouseButtons: Cấu hình nút chuột
      */}
      <OrbitControls 
        makeDefault 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 1.8}
        enablePan={true} // Bật tính năng kéo (Pan)
        panSpeed={1}     // Tốc độ kéo
        
        // CẤU HÌNH NÚT CHUỘT (Mặc định):
        // Trái: Xoay (ROTATE)
        // Phải: Kéo (PAN) -> Bạn giữ chuột phải để kéo hình đi chỗ khác
        // Giữa: Zoom (DOLLY)
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN
        }}
      />

      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[-10, -10, -5]} intensity={0.5} color="white" />

      {RightAngleMarker}

      {/* VẼ CẠNH */}
      {edges.map((edge, index) => {
        const mid = getMidPoint(edge.points[0], edge.points[1]);
        const isOverlap = Object.values(coords).some(p => 
          Math.abs(p[0] - mid[0]) < 0.01 && Math.abs(p[1] - mid[1]) < 0.01 && Math.abs(p[2] - mid[2]) < 0.01
        );
        const textYOffset = isOverlap ? -0.4 : 0.2; 
        
        return (
          <group key={`edge-${index}`}>
            <Line 
              points={edge.points} 
              color={edge.isCustom ? "#ff9800" : (edge.dashed ? "#777" : "#e0e0e0")} 
              lineWidth={edge.dashed ? 1.5 : 2.5} 
              dashed={edge.dashed}
              dashScale={edge.dashed ? 10 : 1}
              dashSize={edge.dashed ? 0.4 : 1}
              gapSize={edge.dashed ? 0.2 : 0}
            />
            {edge.val && (
              <Text 
                position={[mid[0], mid[1] + textYOffset, mid[2]]}
                fontSize={0.35} color="#ffd700" 
                outlineWidth={0.03} outlineColor="#000" fontWeight="bold" anchorY="middle"
              >
                {edge.val}
              </Text>
            )}
          </group>
        )
      })}

      {/* VẼ ĐIỂM */}
      {Object.entries(coords).map(([name, pos]) => {
        const isSelected = selectedPoints.includes(name);
        return (
          <group key={`vertex-${name}`} position={pos}>
            <mesh 
              onClick={(e) => handlePointClick(name, e)}
              onPointerOver={() => document.body.style.cursor = 'pointer'}
              onPointerOut={() => document.body.style.cursor = 'auto'}
            >
              <sphereGeometry args={[isSelected ? 0.2 : 0.05, 16, 16]} /> 
              <meshStandardMaterial 
                color={isSelected ? "#00ff00" : (name === top ? "#ff5722" : "#2196f3")}
                emissive={isSelected ? "#00ff00" : "#000000"} emissiveIntensity={0.5}
                metallic={0.6} roughness={0.2} 
              />
            </mesh>
            <Text 
              position={[0, 0.4, 0]} fontSize={0.25} color={isSelected ? "#00ff00" : "white"}
              fontWeight="bold" outlineWidth={0.04} outlineColor="#000"
            >
              {name}
            </Text>
          </group>
        );
      })}

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#FF6B6B', '#4ECDC4', '#45B7D1']} labelColor="white" />
      </GizmoHelper>
    </Canvas>
  );
};

export default GeometryCanvas;