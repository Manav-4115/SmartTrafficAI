import { Canvas } from "@react-three/fiber";
import { Stars, OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

// 🔵 Rotating Sphere (center object)
function AnimatedSphere() {
  const mesh = useRef();

  useFrame(() => {
    mesh.current.rotation.y += 0.003;
    mesh.current.rotation.x += 0.002;
  });

  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshStandardMaterial
        color="#3b82f6"
        wireframe
      />
    </mesh>
  );
}

export default function ThreeBackground() {
  return (
    <div className="absolute inset-0 -z-10">
      <Canvas>

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} />

        {/* Stars */}
        <Stars
          radius={100}
          depth={50}
          count={5000}
          factor={4}
          fade
        />

        {/* Center Object */}
        <AnimatedSphere />

        {/* Camera Control (disabled zoom for stability) */}
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />

      </Canvas>
    </div>
  );
}