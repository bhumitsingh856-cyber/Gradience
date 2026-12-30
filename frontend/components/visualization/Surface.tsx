"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line } from "@react-three/drei";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Color,
  DoubleSide,
} from "three";
import { useMemo } from "react";
import { useGrid, Contour } from "@/components/visualization/Loss";
import { type Run } from "@/store";
export default function Surface({ run }: { run: Run }) {
  const { values, N, coord, high, low } = useGrid(run);
  const height = (loss: number) => (2 * (loss - low)) / (high - low || 1);
  const mesh = useMemo(() => {
    const g = new BufferGeometry(),
      p: number[] = [],
      ix: number[] = [],
      colors: number[] = [];
    values.forEach((v, i) => {
      const x = i % N,
        y = Math.floor(i / N),
        z = (2 * (v - low)) / (high - low || 1);
      p.push((4 * x) / (N - 1) - 2, z, (4 * y) / (N - 1) - 2);
      colors.push(
        ...new Color().setHSL(0.54 + z * 0.1, 0.8, 0.25 + 0.18 * z).toArray(),
      );
      if (x < N - 1 && y < N - 1)
        ix.push(i, i + N, i + 1, i + 1, i + N, i + N + 1);
    });
    g.setAttribute("position", new Float32BufferAttribute(p, 3));
    g.setAttribute("color", new Float32BufferAttribute(colors, 3));
    g.setIndex(ix);
    return g;
  }, [N, values, low, high]);
  const points = run.history.slice(0, run.cursor + 1).map((f) => {
    const [x, y] = coord(f.weights[0], f.b);
    return [x * 2, height(f.loss) + 0.04, y * 2] as [number, number, number];
  });
  const webgl = useMemo(
    () =>
      typeof document !== "undefined" &&
      !!document.createElement("canvas").getContext("webgl2"),
    [],
  );
  if (!webgl)
    return (
      <>
        <p>WebGL is unavailable. Showing the same surface as contours.</p>
        <Contour run={run} />
      </>
    );
  return (
    <>
      <div style={{ height: 370, background: "#161817" }}>
        <Canvas camera={{ position: [3.5, 4, 5], fov: 43 }} frameloop="demand">
          <mesh geometry={mesh}>
            <meshBasicMaterial
              vertexColors
              side={DoubleSide}
              polygonOffset
              polygonOffsetFactor={1}
              polygonOffsetUnits={1}
            />
          </mesh>
          <mesh geometry={mesh}>
            <meshBasicMaterial
              color="#73beff"
              wireframe
              transparent
              opacity={0.3}
            />
          </mesh>
          {points.length > 1 && (
            <Line points={points} color="orange" lineWidth={3} />
          )}
          <mesh position={points.at(-1)}>
            <sphereGeometry args={[0.07]} />
            <meshBasicMaterial color="white" />
          </mesh>
          <OrbitControls target={[0, 0.45, 0]} />
        </Canvas>
      </div>
      <p>
        Drag to rotate · Horizontal axes are weight and bias. Height represents
        MSE. The white point marks the current model.
      </p>
    </>
  );
}
