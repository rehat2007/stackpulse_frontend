"use client";

import { Line } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const REGIONS = [
  { name: "us-east-1", lat: 39, lon: -77, color: "#3ddc97" },
  { name: "us-west-2", lat: 37, lon: -122, color: "#6c8cff" },
  { name: "eu-west-1", lat: 53, lon: -6, color: "#a481ff" }
];

function toVec3(lat: number, lon: number, radius: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function Globe() {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06;
  });

  const arcs = useMemo(() => {
    const pairs = [
      [0, 1],
      [1, 2],
      [2, 0]
    ];
    return pairs.map(([from, to]) => {
      const start = toVec3(REGIONS[from].lat, REGIONS[from].lon, 1.58);
      const end = toVec3(REGIONS[to].lat, REGIONS[to].lon, 1.58);
      const mid = start
        .clone()
        .add(end)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(2.2);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      return curve.getPoints(48).map((point) => point.toArray() as [number, number, number]);
    });
  }, []);

  const particles = useMemo(() => {
    const positions = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const radius = 2.1 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    return positions;
  }, []);

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.58, 4]} />
        <meshBasicMaterial color="#3ddc97" wireframe transparent opacity={0.2} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.52, 32, 32]} />
        <meshBasicMaterial color="#0a0d15" transparent opacity={0.9} />
      </mesh>

      {REGIONS.map((region) => {
        const position = toVec3(region.lat, region.lon, 1.6);
        return (
          <group key={region.name} position={position}>
            <mesh>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshBasicMaterial color={region.color} />
            </mesh>
            <mesh>
              <ringGeometry args={[0.055, 0.07, 24]} />
              <meshBasicMaterial
                color={region.color}
                transparent
                opacity={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {arcs.map((points, index) => (
        <Line
          key={index}
          points={points}
          color={index === 1 ? "#6c8cff" : "#3ddc97"}
          lineWidth={1}
          transparent
          opacity={0.5}
          dashed
          dashSize={0.06}
          gapSize={0.08}
        />
      ))}

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.014}
          color="#6c8cff"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function Rig() {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      state.pointer.y * 0.12,
      4,
      delta
    );
    group.current.rotation.z = THREE.MathUtils.damp(
      group.current.rotation.z,
      state.pointer.x * 0.06,
      4,
      delta
    );
  });

  return (
    <group ref={group}>
      <Globe />
    </group>
  );
}

export default function ProbeGlobe() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.7], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <ambientLight intensity={0.7} />
      <Rig />
    </Canvas>
  );
}
