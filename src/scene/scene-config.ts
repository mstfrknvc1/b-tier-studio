export type SceneName = 'hero' | 'unides' | 'okego' | 'dragon';

export interface ScenePart {
  url: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  animation?: string;
  animationSpeed?: number;
  motion?: 'float' | 'scan' | 'patrol' | 'hover';
  wave?: boolean;
}

export interface SceneAsset {
  label: string;
  ground?: boolean;
  parts: ScenePart[];
  framePadding: number;
  mobileFramePadding?: number;
  rotation: [number, number, number];
}

/** 42. Filo — B-TIER Studio tarafından üretilen yerel 3D GLB modelleri */
export const sceneAssets: Record<SceneName, SceneAsset> = {
  hero: {
    label: '42. Filo astronot karakteri (low-poly)',
    ground: true,
    framePadding: 1.08,
    mobileFramePadding: 1.14,
    rotation: [0.05, -0.22, 0],
    parts: [{ url: '/models/Karakter-lowpoly.glb', animation: 'Idle_Loop', animationSpeed: 0.9, wave: true }],
  },
  unides: {
    label: '42. Filo Revolver silah modeli (low-poly)',
    framePadding: 1.12,
    rotation: [0.22, -0.45, -0.12],
    parts: [{ url: '/models/Revolver-lowpoly.glb', motion: 'scan' }],
  },
  okego: {
    label: '42. Filo taktik el feneri modeli (low-poly)',
    framePadding: 1.14,
    rotation: [0.32, -0.38, 0.14],
    parts: [{ url: '/models/ElFeneri-lowpoly.glb', motion: 'patrol' }],
  },
  dragon: {
    label: '42. Filo Dragon Mermi Kutusu',
    framePadding: 1.62,
    rotation: [0.34, -0.52, 0.06],
    parts: [{ url: '/models/dragon_ammo_box_lowpoly.glb', motion: 'scan' }],
  },
};

export const scenePixelRatio = 1.4;
