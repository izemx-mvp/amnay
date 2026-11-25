import { PALETTE } from "./palette";

/** Warm key, soft fill, faint cuivre-clair rim. No shadow casting anywhere. */
export function Lights() {
  return (
    <>
      <hemisphereLight args={[PALETTE.ivoire, PALETTE.sable, 1.0]} />
      {/* key: warm, top-left-front */}
      <directionalLight position={[-3, 4, 5]} intensity={2.9} color={PALETTE.ivoire} />
      {/* fill: soft, from the right */}
      <directionalLight position={[4, -1, 3]} intensity={0.9} color={PALETTE.sable} />
      {/* rim: faint, from behind */}
      <directionalLight position={[2, 3, -5]} intensity={1.1} color={PALETTE.cuivreClair} />
    </>
  );
}
