
"use client";

import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";

const NetworkScene = dynamic(
  () => import("./NetworkScene"),
  { ssr: false }
);

export default function StoryNetworkVisual() {
  return (
    <div className="story-network-visual" aria-hidden="true">
      <Canvas
        camera={{
          position: [0, 0, 5],
          fov: 40,
        }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
        }}
      >
        <NetworkScene transparent />
      </Canvas>
    </div>
  );
}
