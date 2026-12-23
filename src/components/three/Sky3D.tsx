import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';
import type { Book, Subject } from '@/data/types';
import { useL } from '@/i18n';
import { sky3d, type V3 } from '@/lib/constellation';

interface Props {
  subjects: Subject[];
  books: Book[];
  active: string | null;
  onSubject: (id: string) => void;
  onHover: (b: Book | null) => void;
  onOpen: (b: Book) => void;
}
const HOME = new THREE.Vector3(0, 3, 27);

function Scene({ subjects, books, active, onSubject, onHover, onOpen }: Props) {
  const l = useL();
  const groups = useMemo(() => sky3d(subjects, books), [subjects, books]);
  const stars = useMemo(
    () => groups.flatMap((g) => g.stars.map((s) => ({ ...s, subject: g.subject }))),
    [groups],
  );
  const mesh = useRef<THREE.InstancedMesh>(null);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const world = useRef<THREE.Group>(null);
  const hot = useRef(-1);
  const flying = useRef(false);
  const { camera, gl, invalidate, size } = useThree();
  useEffect(() => {
    // On wide screens the sky sits beside the page title, not under it.
    const shift =
      size.width >= 1024 ? size.width * (document.documentElement.dir === 'rtl' ? 0.13 : -0.13) : 0;
    (camera as THREE.PerspectiveCamera).setViewOffset(
      size.width,
      size.height,
      shift,
      0,
      size.width,
      size.height,
    );
  }, [camera, size]);
  const tmp = useMemo(() => new THREE.Object3D(), []);

  const lines = useMemo(() => {
    const all: number[] = [];
    const focus: number[] = [];
    for (const g of groups)
      for (const [a, b] of g.lines)
        (g.subject.id === active ? focus : all).push(...g.stars[a].at, ...g.stars[b].at);
    const make = (p: number[]) =>
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return { all: make(all), focus: make(focus) };
  }, [groups, active]);
  useEffect(
    () => () => {
      lines.all.dispose();
      lines.focus.dispose();
    },
    [lines],
  );
  const dust = useMemo(() => {
    const p = new Float32Array(900);
    for (let i = 0; i < 300; i++)
      new THREE.Vector3()
        .setFromSphericalCoords(34 + (i % 9), Math.acos(1 - (2 * (i + 0.5)) / 300), i * 2.39996)
        .toArray(p, i * 3);
    return p;
  }, []);

  useLayoutEffect(() => {
    const color = new THREE.Color();
    stars.forEach((s, i) =>
      mesh.current?.setColorAt(
        i,
        color.set(active && s.subject.id !== active ? '#4a5078' : i % 4 ? '#F6F0E3' : '#E9A93B'),
      ),
    );
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [stars, active]);

  const goal = useRef({ target: new THREE.Vector3(), eye: HOME.clone() });
  useEffect(() => {
    const g = groups.find((x) => x.subject.id === active);
    const target = g ? new THREE.Vector3(...g.center) : new THREE.Vector3();
    if (world.current) target.applyEuler(world.current.rotation);
    goal.current = {
      target,
      eye: g
        ? target.clone().add(
            target
              .clone()
              .setY(target.y * 0.3)
              .normalize()
              .multiplyScalar(7.5),
          )
        : HOME.clone(),
    };
    flying.current = true;
  }, [active, groups]);
  useEffect(() => {
    // The first gesture hands the camera back to the visitor.
    const stop = () => (flying.current = false);
    gl.domElement.addEventListener('pointerdown', stop);
    gl.domElement.addEventListener('wheel', stop, { passive: true });
    return () => {
      gl.domElement.removeEventListener('pointerdown', stop);
      gl.domElement.removeEventListener('wheel', stop);
    };
  }, [gl]);

  useFrame(({ clock }, dt) => {
    const time = clock.elapsedTime;
    if (world.current && !active) world.current.rotation.y += Math.min(dt, 0.05) * 0.025;
    stars.forEach((s, i) => {
      tmp.position.set(s.at[0], s.at[1] + Math.sin(time * 0.6 + i) * 0.07, s.at[2]);
      tmp.rotation.set(0, time * 0.3 + i, 0.4);
      tmp.scale.setScalar((0.12 + (i % 3) * 0.035) * (i === hot.current ? 2.2 : 1));
      tmp.updateMatrix();
      mesh.current?.setMatrixAt(i, tmp.matrix);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
    if (flying.current && controls.current) {
      const k = 1 - Math.exp(-dt * 3.2);
      controls.current.target.lerp(goal.current.target, k);
      camera.position.lerp(goal.current.eye, k);
      if (camera.position.distanceTo(goal.current.eye) < 0.05) flying.current = false;
      controls.current.update();
    }
    invalidate();
  });
  // Bounds are computed once for the resting positions: the drift is far smaller than the raycast margin.
  useEffect(() => mesh.current?.computeBoundingSphere(), [stars]);

  const hover = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.instanceId === undefined || e.instanceId === hot.current) return;
    hot.current = e.instanceId;
    gl.domElement.style.cursor = 'pointer';
    onHover(stars[e.instanceId].book);
  };
  return (
    <>
      <group ref={world}>
        <instancedMesh
          ref={mesh}
          args={[undefined, undefined, stars.length]}
          frustumCulled={false}
          onPointerMove={hover}
          onPointerOut={() => {
            hot.current = -1;
            gl.domElement.style.cursor = 'grab';
            onHover(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta < 6 && e.instanceId !== undefined) onOpen(stars[e.instanceId].book);
          }}
        >
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
        <lineSegments geometry={lines.all}>
          <lineBasicMaterial color="#36B5A8" transparent opacity={active ? 0.12 : 0.42} toneMapped={false} />
        </lineSegments>
        <lineSegments geometry={lines.focus}>
          <lineBasicMaterial color="#5fe0d2" toneMapped={false} />
        </lineSegments>
        {groups.map((g) => (
          <Html
            key={g.subject.id}
            position={[g.center[0], g.center[1] - 2.7, g.center[2]] as V3}
            center
            zIndexRange={[20, 0]}
            wrapperClass="pointer-events-none"
          >
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => onSubject(g.subject.id)}
              className={`pointer-events-auto rounded-sm px-2 py-0.5 text-sm font-semibold whitespace-nowrap transition-opacity ${active && active !== g.subject.id ? 'opacity-40' : ''} ${active === g.subject.id ? 'bg-saffron text-ink' : 'bg-ink/75 text-parchment hover:bg-cobalt'}`}
            >
              {l(g.subject.name)}
            </button>
          </Html>
        ))}
      </group>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.09} color="#8f96c8" />
      </points>
      <OrbitControls
        ref={controls}
        enablePan={false}
        minDistance={4}
        maxDistance={40}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}
/** The Ilm Constellation: every subject a constellation, every book a star. Drag to orbit, scroll to zoom. */
export default function Sky3D(props: Props) {
  return (
    <Canvas
      aria-hidden
      camera={{ position: HOME.toArray(), fov: 50 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ cursor: 'grab', touchAction: 'none' }}
      data-lenis-prevent
    >
      <Scene {...props} />
    </Canvas>
  );
}
