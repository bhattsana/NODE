
"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  MeshPhysicalMaterial,
  Object3D,
  SphereGeometry,
  Vector3,
} from "three";
import { useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";

function createNetwork() {
  const points: Vector3[] = [];
  const count = 400;
  const radius = 1.5;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ringRadius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;

    points.push(
      new Vector3(
        Math.cos(theta) * ringRadius * radius,
        y * radius,
        Math.sin(theta) * ringRadius * radius
      )
    );
  }

  const edges: [Vector3, Vector3][] = [];

  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      if (points[i].distanceTo(points[j]) < 0.34) {
        edges.push([points[i], points[j]]);
      }
    }
  }

  return { points, edges };
}




function createEcosystem() {
  const points: Vector3[] = [];
  const edges: [Vector3, Vector3][] = [];

  const clusterCount = 22;
  const clusters: Vector3[] = [];
  const clusterNodes: Vector3[][] = [];
  const CORE_RADIUS = 1.68;

  let seed = 7391;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  // Distribute clusters throughout a 3D ellipsoid.
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < clusterCount; i++) {
    const y = 1 - (i / (clusterCount - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;

    const direction = new Vector3(
      Math.cos(angle) * radius,
      y,
      Math.sin(angle) * radius
    );

    const center = new Vector3(
      direction.x * (4.4 + random() * 1.2),
      direction.y * (2.8 + random() * 0.7),
      direction.z * (2.8 + random() * 1.2)
    );

    clusters.push(center);
  }

  // Generate dense local galaxy clusters.
  clusters.forEach((center) => {
    const localNodes: Vector3[] = [];

    const count = 16 + Math.floor(random() * 13);

    for (let i = 0; i < count; i++) {
      const offset = new Vector3(
        (random() - 0.5) * 1.1,
        (random() - 0.5) * 0.9,
        (random() - 0.5) * 1.1
      );

      const point = center.clone().add(offset);

      localNodes.push(point);
      points.push(point);
    }

    clusterNodes.push(localNodes);

    // Connect nearby nodes within each cluster.
    for (let i = 0; i < localNodes.length; i++) {
      const nearest: { point: Vector3; distance: number }[] = [];

      for (let j = 0; j < localNodes.length; j++) {
        if (i === j) continue;

        const distance = localNodes[i].distanceTo(localNodes[j]);

        if (distance < 0.65) {
          nearest.push({
            point: localNodes[j],
            distance,
          });
        }
      }

      nearest.sort((a, b) => a.distance - b.distance);

      nearest.slice(0, 3).forEach(({ point }) => {
        if (random() > 0.25) {
          edges.push([localNodes[i], point]);
        }
      });
    }
  });

  // Create curved filaments between independent clusters.
  function connectClusters(
    start: Vector3,
    end: Vector3,
    variation: number
  ) {
    const path: Vector3[] = [];

    const midpoint = start.clone().add(end).multiplyScalar(0.5);

    const direction = end.clone().sub(start).normalize();

    const reference = Math.abs(direction.y) > 0.9
      ? new Vector3(1, 0, 0)
      : new Vector3(0, 1, 0);

    const tangent = new Vector3()
      .crossVectors(direction, reference)
      .normalize();

    const bitangent = new Vector3()
      .crossVectors(direction, tangent)
      .normalize();

    const controlA = start.clone()
      .lerp(midpoint, 0.45)
      .addScaledVector(tangent, variation)
      .addScaledVector(bitangent, variation * 0.6);

    const controlB = end.clone()
      .lerp(midpoint, 0.45)
      .addScaledVector(tangent, -variation * 0.7)
      .addScaledVector(bitangent, variation);

    const steps = 15;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const inverse = 1 - t;

      const point = start.clone()
        .multiplyScalar(inverse * inverse * inverse)
        .addScaledVector(controlA, 3 * inverse * inverse * t)
        .addScaledVector(controlB, 3 * inverse * t * t)
        .addScaledVector(end, t * t * t);

      const distanceFromCenter = point.length();

    if (distanceFromCenter < CORE_RADIUS) {
        point.setLength(CORE_RADIUS);
    }

    path.push(point);
    points.push(point);
    }

    for (let i = 0; i < path.length - 1; i++) {
      edges.push([path[i], path[i + 1]]);
    }
  }

  // Connect the central sphere to the outer ecosystem.
const surfaceConnections = 18;

clusters
  .map((center, index) => ({
    center,
    index,
    distance: center.length(),
  }))
  .sort((a, b) => a.distance - b.distance)
  .slice(0, surfaceConnections)
  .forEach(({ center }) => {
    const direction = center.clone().normalize();

    const surfacePoint = direction.clone().multiplyScalar(1.55);

    connectClusters(
      surfacePoint,
      center,
      (random() - 0.5) * 0.45
    );
  });

  // Connect each cluster to its closest independent clusters.
  const connected = new Set<string>();

  clusters.forEach((center, index) => {
    const nearest = clusters
      .map((other, otherIndex) => ({
        index: otherIndex,
        distance: center.distanceTo(other),
      }))
      .filter((item) => item.index !== index)
      .sort((a, b) => a.distance - b.distance);

    nearest.slice(0, 2).forEach(({ index: otherIndex, distance }) => {
      const key = [index, otherIndex].sort((a, b) => a - b).join("-");

      if (connected.has(key) || distance > 5.8) return;

      connected.add(key);

      connectClusters(
        center,
        clusters[otherIndex],
        (random() - 0.5) * 1.5
      );
    });
  });

  // Add secondary bridges between nearby cluster regions.
  for (let i = 0; i < clusterCount; i++) {
    for (let j = i + 1; j < clusterCount; j++) {
      const distance = clusters[i].distanceTo(clusters[j]);

      if (distance < 6.0 && distance > 3.2 && random() > 0.85) {
        connectClusters(
          clusters[i],
          clusters[j],
          (random() - 0.5) * 1.2
        );
      }
    }
  }

  return { points, edges };
}





function Network() {
  const groupRef = useRef<Group | null>(null);
  const nodesRef = useRef<InstancedMesh | null>(null);
  const edgesRef = useRef<InstancedMesh | null>(null);

  const { points, edges } = useMemo(() => createNetwork(), []);

  const nodeGeometry = useMemo(
    () => new SphereGeometry(1, 32, 32),
    []
  );

  const edgeGeometry = useMemo(
    () => new CylinderGeometry(1, 1, 1, 16, 1, false),
    []
  );

  const nodeMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 1,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 2.5,
      }),
    []
  );

  const edgeMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 1,
        roughness: 0.19,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        envMapIntensity: 2.2,
      }),
    []
  );

  useLayoutEffect(() => {
    const nodes = nodesRef.current;
    const connections = edgesRef.current;

    if (!nodes || !connections) return;

    const dummy = new Object3D();

    points.forEach((point, index) => {
      dummy.position.copy(point);

      const variation = Math.sin(index * 12.9898) * 0.5 + 0.5;
      const size = index % 29 === 0
        ? 0.042
        : 0.016 + variation * 0.009;

      dummy.scale.setScalar(size);
      dummy.updateMatrix();

      nodes.setMatrixAt(index, dummy.matrix);

      nodes.setColorAt(
        index,
        new Color("#dce3eb")
      );
    });

    edges.forEach(([start, end], index) => {
      const direction = new Vector3().subVectors(end, start);
      const length = direction.length();

      dummy.position.copy(start).add(end).multiplyScalar(0.5);

      dummy.quaternion.setFromUnitVectors(
        new Vector3(0, 1, 0),
        direction.clone().normalize()
      );

      const variation = Math.sin(index * 7.31) * 0.5 + 0.5;
      const thickness = 0.0035 + variation * 0.0025;

      dummy.scale.set(thickness, length, thickness);
      dummy.updateMatrix();

      connections.setMatrixAt(index, dummy.matrix);

      connections.setColorAt(
        index,
        new Color(index % 19 === 0 ? "#ffffff" : "#b9c3cf")
      );
    });

    nodes.instanceMatrix.needsUpdate = true;
    connections.instanceMatrix.needsUpdate = true;

    if (nodes.instanceColor) {
      nodes.instanceColor.needsUpdate = true;
    }

    if (connections.instanceColor) {
      connections.instanceColor.needsUpdate = true;
    }
  }, [points, edges]);

  useFrame((state, delta) => {
  if (!groupRef.current) return;

  const group = groupRef.current;

  const dt = Math.min(delta, 1 / 30);

  group.rotation.y += dt * 0.035;

  const targetX = state.pointer.y * 0.12;
  const targetZ = -state.pointer.x * 0.09;

  const smoothing = 1 - Math.exp(-dt * 0.7);

  group.rotation.x +=
    (targetX - group.rotation.x) * smoothing;

  group.rotation.z +=
    (targetZ - group.rotation.z) * smoothing;
});

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={edgesRef}
        args={[edgeGeometry, edgeMaterial, edges.length]}
        frustumCulled={false}
      />

      <instancedMesh
        ref={nodesRef}
        args={[nodeGeometry, nodeMaterial, points.length]}
        frustumCulled={false}
      />
    </group>
  );
}

function Ecosystem() {
  const groupRef = useRef<Group | null>(null);
  const nodesRef = useRef<InstancedMesh | null>(null);
  const edgesRef = useRef<InstancedMesh | null>(null);

  const { points, edges } = useMemo(
    () => createEcosystem(),
    []
  );

  const nodeGeometry = useMemo(
    () => new SphereGeometry(1, 16, 16),
    []
  );

  const edgeGeometry = useMemo(
    () => new CylinderGeometry(1, 1, 1, 6, 1, false),
    []
  );

  const nodeMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 0.8,
        roughness: 0.3,
        emissive: "#526174",
        emissiveIntensity: 0.25,
      }),
    []
  );

  const edgeMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#aebdce",
        metalness: 0.7,
        roughness: 0.4,
        transparent: true,
        opacity: 0.55,
      }),
    []
  );

  useLayoutEffect(() => {
    const nodes = nodesRef.current;
    const connections = edgesRef.current;

    if (!nodes || !connections) return;

    const dummy = new Object3D();

    points.forEach((point, index) => {
      dummy.position.copy(point);

      const size = index % 12 === 0 ? 0.055 : 0.025;

      dummy.scale.setScalar(size);
      dummy.updateMatrix();

      nodes.setMatrixAt(index, dummy.matrix);

      nodes.setColorAt(
        index,
        new Color("#cbd5e1")
      );
    });

    edges.forEach(([start, end], index) => {
      const direction = new Vector3().subVectors(end, start);
      const length = direction.length();

      dummy.position.copy(start).add(end).multiplyScalar(0.5);

      dummy.quaternion.setFromUnitVectors(
        new Vector3(0, 1, 0),
        direction.clone().normalize()
      );

      dummy.scale.set(0.003, length, 0.003);
      dummy.updateMatrix();

      connections.setMatrixAt(index, dummy.matrix);

      connections.setColorAt(
        index,
        new Color("#aebdce")
      );
    });

    nodes.instanceMatrix.needsUpdate = true;
    connections.instanceMatrix.needsUpdate = true;

    if (nodes.instanceColor) {
      nodes.instanceColor.needsUpdate = true;
    }

    if (connections.instanceColor) {
      connections.instanceColor.needsUpdate = true;
    }
  }, [points, edges]);

  useFrame((_, delta) => {
  if (!groupRef.current) return;

  const dt = Math.min(delta, 1 / 30);

  groupRef.current.rotation.z += dt * 0.002;
});

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={edgesRef}
        args={[edgeGeometry, edgeMaterial, edges.length]}
        frustumCulled={false}
      />

      <instancedMesh
        ref={nodesRef}
        args={[nodeGeometry, nodeMaterial, points.length]}
        frustumCulled={false}
      />
    </group>
  );
}


export default function NetworkScene({
  transparent = false,
  ecosystem = false,
}: {
  transparent?: boolean;
  ecosystem?: boolean;
}) {
  return (
    <>
    {!transparent && (
         <color attach="background" args={["#0b0b0b"]} />
    )}

      <ambientLight intensity={0.3} />

      <directionalLight
        position={[5, 6, 5]}
        intensity={4}
      />

      <directionalLight
        position={[-5, 2, -4]}
        intensity={2.5}
        color="#a9bbd4"
      />

      <pointLight
        position={[0, -3, 4]}
        intensity={2.5}
        color="#ffffff"
      />

      <pointLight
        position={[3, -2, -3]}
        intensity={1.5}
        color="#dce3eb"
      />

      <Environment preset="studio" />

      {ecosystem ? <Ecosystem /> : <Network />}

    </>
  );
}
