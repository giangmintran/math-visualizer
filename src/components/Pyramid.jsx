import { useState, useEffect } from 'react'
import { Edges } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'

export default function Pyramid({ showEdges }) {
  const [input, setInput] = useState('')
  const [points, setPoints] = useState([]) // Array to store points
  const [lines, setLines] = useState([]) // Array to store lines between points

  const handleInputChange = (e) => {
    const value = e.target.value
    setInput(value)

    // Regex to parse the problem description
    const squareBaseRegex = /hình vuông/i
    const perpendicularRegex = /vuông góc/i
    const midpointRegex = /trung điểm của ([A-Z])([A-Z])/i

    const parsedPoints = []
    const parsedLines = []

    // Example: Parse square base ABCD
    if (squareBaseRegex.test(value)) {
      parsedPoints.push(
        { name: 'A', x: -1, y: -1, z: 0 },
        { name: 'B', x: 1, y: -1, z: 0 },
        { name: 'C', x: 1, y: 1, z: 0 },
        { name: 'D', x: -1, y: 1, z: 0 }
      )
      
      parsedLines.push(['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A'])
    }

    // Example: Parse perpendicular SA
    if (perpendicularRegex.test(value)) {
      parsedPoints.push({ name: 'S', x: 0, y: 0, z: 2 })
      parsedLines.push(['S', 'A'], ['S', 'B'], ['S', 'C'], ['S', 'D'])
    }

    // Example: Parse midpoint M of AB
    const midpointMatch = value.match(midpointRegex)
    if (midpointMatch) {
      const [_, p1, p2] = midpointMatch
      const point1 = parsedPoints.find((p) => p.name === p1)
      const point2 = parsedPoints.find((p) => p.name === p2)
      if (point1 && point2) {
        const midpoint = {
          name: 'M',
          x: (point1.x + point2.x) / 2,
          y: (point1.y + point2.y) / 2,
          z: (point1.z + point2.z) / 2,
        }
        parsedPoints.push(midpoint)
      }
    }

    setPoints(parsedPoints)
    setLines(parsedLines)
  }

  return (
    <>
      <div style={{ marginBottom: '10px' }}>
        <label>
          Enter problem description:
          <textarea
            value={input}
            onChange={handleInputChange}
            style={{ marginLeft: '10px', padding: '5px', width: '100%', height: '100px' }}
          />
        </label>
      </div>
      <Canvas>
        {points.map((point, index) => (
          <mesh key={index} position={[point.x, point.y, point.z]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color="red" />
          </mesh>
        ))}
        {lines.map(([start, end], index) => {
          const startPoint = points.find((p) => p.name === start)
          const endPoint = points.find((p) => p.name === end)
          if (startPoint && endPoint) {
            return (
              <line key={index}>
                <geometry
                  attach="geometry"
                  vertices={[
                    new THREE.Vector3(startPoint.x, startPoint.y, startPoint.z),
                    new THREE.Vector3(endPoint.x, endPoint.y, endPoint.z),
                  ]}
                />
                <lineBasicMaterial attach="material" color="blue" />
              </line>
            )
          }
          return null
        })}
      </Canvas>
    </>
  )
}
