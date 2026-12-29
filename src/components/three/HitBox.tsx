import { hoverBinding } from "./interactive";

/** Hidden, raycastable hit volume that makes small equipment easy to tap. */
export function HitBox({
  args,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  id,
  hint,
  onSelect,
}: {
  args: [number, number, number];
  position?: [number, number, number];
  rotation?: [number, number, number];
  id: string;
  hint: string;
  onSelect: () => void;
}) {
  const binding = hoverBinding(id, hint);
  return (
    <mesh
      position={position}
      rotation={rotation}
      {...binding}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
    >
      <boxGeometry args={args} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}
