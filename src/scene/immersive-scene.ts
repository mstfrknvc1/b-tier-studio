import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { SceneAsset } from './scene-config';
import { scenePixelRatio } from './scene-config';

export async function mountScene(canvas: HTMLCanvasElement, host: HTMLElement, asset: SceneAsset) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, scenePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
  scene.add(new THREE.HemisphereLight(0xf5ebd0, 0x3a1830, 2.6));
  const key = new THREE.DirectionalLight(0xfff5e0, 3.6);
  key.position.set(-3, 6, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xd63b7e, 2.3);
  fill.position.set(4, 2, -2); scene.add(fill);
  const sceneRoot = new THREE.Group();
  sceneRoot.rotation.set(...asset.rotation); scene.add(sceneRoot);
  const loader = new GLTFLoader();
  let loaded: Array<{ part: SceneAsset['parts'][number]; gltf: Awaited<ReturnType<typeof loader.loadAsync>> }>;
  try {
    loaded = await Promise.all(asset.parts.map(async part => ({ part, gltf: await loader.loadAsync(part.url) })));
  } catch (error) { renderer.dispose(); throw error; }
  const mixers: import('three').AnimationMixer[] = [];
  const rotors: Array<{ pivot: import('three').Group; direction: number }> = [];
  const wavers: Array<{
    model: import('three').Object3D;
    upper: import('three').Object3D;
    lower: import('three').Object3D;
    hand?: import('three').Object3D;
    head?: import('three').Object3D;
  }> = [];
  loaded.forEach(({ part, gltf }) => {
    const model = gltf.scene;
    model.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((mat) => {
          if (mat && 'flatShading' in mat) {
            (mat as THREE.MeshStandardMaterial).flatShading = true;
            mat.needsUpdate = true;
          }
        });
      }
    });
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const unitScale = 2.5 / Math.max(size.x, size.y, size.z, 0.001);
    model.scale.multiplyScalar(unitScale);
    model.position.sub(center.multiplyScalar(unitScale));
    const root = new THREE.Group();
    root.add(model);
    root.position.set(...(part.position ?? [0, 0, 0]));
    root.rotation.set(...(part.rotation ?? [0, 0, 0]));
    root.scale.setScalar(part.scale ?? 1);
    sceneRoot.add(root);
    if (part.motion === 'hover') {
      model.updateMatrixWorld(true);
      const hubs: import('three').Object3D[] = [], blades: import('three').Object3D[] = [];
      model.traverse(item => {
        if (/rotor[_ ]hub/i.test(item.name)) hubs.push(item);
        if (/rotor[_ ]blade/i.test(item.name)) blades.push(item);
      });
      const pivots = hubs.map((hub, index) => {
        const pivot = new THREE.Group();
        model.add(pivot);
        pivot.position.copy(model.worldToLocal(hub.getWorldPosition(new THREE.Vector3())));
        rotors.push({ pivot, direction: index % 2 ? -1 : 1 });
        return pivot;
      });
      model.updateMatrixWorld(true);
      blades.forEach(blade => {
        if (!(blade instanceof THREE.Mesh)) return;
        // Blades use baked model-space vertices; rotate those vertices around their own shaft.
        blade.geometry.computeBoundingBox();
        const center = blade.geometry.boundingBox!.getCenter(new THREE.Vector3());
        const closest = [...pivots].sort((a,b) => a.position.distanceToSquared(center) - b.position.distanceToSquared(center))[0];
        if (!closest) return;
        const geometry = blade.geometry.clone();
        geometry.translate(-closest.position.x, -closest.position.y, -closest.position.z);
        blade.geometry.dispose(); blade.geometry = geometry;
        closest.add(blade);
        blade.position.set(0, 0, 0); blade.rotation.set(0, 0, 0); blade.scale.set(1, 1, 1);
      });
    }

    if (gltf.animations.length) {
      const clip = (part.animation && THREE.AnimationClip.findByName(gltf.animations, part.animation)) || gltf.animations[0];
      const mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(clip).setEffectiveTimeScale(part.animationSpeed ?? 1).play();
      mixers.push(mixer);
    }
    if (part.wave) {
      const upper = model.getObjectByName('upperarm_r');
      const lower = model.getObjectByName('lowerarm_r');
      const hand = model.getObjectByName('hand_r');
      const head = model.getObjectByName('Head');
      if (upper && lower) {
        wavers.push({ model, upper, lower, hand: hand ?? undefined, head: head ?? undefined });
      }
    }
    // A gentle hardware presentation loop; the downloaded geometry is left intact.
    if (part.motion) {
      const duration = part.motion === 'patrol' ? 8 : 10;
      const amplitude = part.motion === 'patrol' ? 0.1 : 0.04;
      const yaw = part.motion === 'scan' ? 0.2 : 0.09;
      const times = [0, duration / 4, duration / 2, duration * 3 / 4, duration];
      const clip = new THREE.AnimationClip('hardware-presentation', duration, [
        new THREE.NumberKeyframeTrack('.position[y]', times, [root.position.y, root.position.y + amplitude, root.position.y, root.position.y - amplitude, root.position.y]),
        new THREE.NumberKeyframeTrack('.rotation[y]', times, [root.rotation.y, root.rotation.y + yaw, root.rotation.y, root.rotation.y - yaw, root.rotation.y]),
      ]);
      const mixer = new THREE.AnimationMixer(root);
      mixer.clipAction(clip).play(); mixers.push(mixer);
    }
  });
  if (asset.ground) {
    mixers.forEach(mixer => mixer.update(0));
    sceneRoot.updateMatrixWorld(true);
    const feetY = new THREE.Box3().setFromObject(sceneRoot).min.y;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.01, 0.12, 48), [
      new THREE.MeshStandardMaterial({ color: 0xd63b7e, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0xedb640, roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: 0x241428, roughness: 1 }),
    ]);
    base.position.set(0, feetY - 0.06, 0); sceneRoot.add(base);
    const contact = new THREE.Mesh(new THREE.CircleGeometry(0.58, 48), new THREE.MeshBasicMaterial({ color: 0x3c274c, transparent: true, opacity: 0.16, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2; contact.scale.set(1, 0.48, 1);
    contact.position.set(0, feetY + 0.001, 0); sceneRoot.add(contact);
  }
  sceneRoot.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(sceneRoot).getSize(new THREE.Vector3());
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, disposed = false, frame = 0, pointerX = 0, pointerY = 0, waveTime = 0;
  const _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3(), _curDir = new THREE.Vector3(), _tgtDir = new THREE.Vector3();
  const _qParent = new THREE.Quaternion(), _qWorld = new THREE.Quaternion(), _qDelta = new THREE.Quaternion(), _qTargetLocal = new THREE.Quaternion();
  const aimBoneModelSpace = (
    model: import('three').Object3D,
    bone: import('three').Object3D,
    child: import('three').Object3D,
    dirModel: import('three').Vector3,
    weight = 1
  ) => {
    model.updateMatrixWorld(true);
    bone.getWorldPosition(_p0);
    child.getWorldPosition(_p1);
    _curDir.subVectors(_p1, _p0).normalize();
    model.getWorldQuaternion(_qWorld);
    _tgtDir.copy(dirModel).normalize().applyQuaternion(_qWorld);
    _qDelta.setFromUnitVectors(_curDir, _tgtDir);
    bone.getWorldQuaternion(_qWorld);
    _qWorld.premultiply(_qDelta);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_qParent);
      _qTargetLocal.copy(_qParent).invert().multiply(_qWorld);
      bone.quaternion.slerp(_qTargetLocal, weight);
    }
  };
  const applyWavers = (t: number) => {
    for (const w of wavers) {
      // Gentle, friendly open-hand wave: steady raised shoulder, smooth side-to-side forearm sway
      const swing = Math.sin(t * 4.2);
      const upperDir = new THREE.Vector3(-0.88, 0.38, 0.10);
      const lowerDir = new THREE.Vector3(-0.22 + swing * 0.28, 0.95, 0.08);
      aimBoneModelSpace(w.model, w.upper, w.lower, upperDir, 0.95);
      if (w.hand) {
        aimBoneModelSpace(w.model, w.lower, w.hand, lowerDir, 0.95);
        // Rotate forearm gently so palm faces the viewer + light wrist wave
        w.lower.rotation.y += 0.55;
        w.hand.rotation.z += swing * 0.14;
      }
      if (w.head) {
        w.head.rotation.z += Math.sin(t * 2.1) * 0.05;
      }
    }
  };
  const clock = new THREE.Clock();
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const vertical = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontal = Math.atan(Math.tan(vertical) * camera.aspect);
    const padding = innerWidth < 700 ? asset.mobileFramePadding ?? asset.framePadding : asset.framePadding;
    camera.position.set(0, 0, (Math.max(size.y / (2 * Math.tan(vertical)), size.x / (2 * Math.tan(horizontal))) + size.z / 2 + 0.35) * padding);
    camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const animate = () => {
    if (disposed || !visible || document.hidden) { frame = 0; return; }
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!motionPreference.matches) {
      waveTime += delta;
      mixers.forEach(mixer => mixer.update(delta));
      if (wavers.length) applyWavers(waveTime);
      rotors.forEach(({ pivot, direction }) => { pivot.rotation.y += delta * 12 * direction; });
      const progress = Number.parseFloat(host.style.getPropertyValue('--scroll-turn-right')) || 0;
      const ease = 1 - Math.exp(-delta * 5);
      sceneRoot.rotation.y += (asset.rotation[1] + pointerX + progress * 0.8 - sceneRoot.rotation.y) * ease;
      sceneRoot.rotation.x += (asset.rotation[0] - pointerY - sceneRoot.rotation.x) * ease;
    } else sceneRoot.rotation.set(...asset.rotation);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  };
  const resume = () => { if (!frame && visible && !document.hidden && !disposed) { clock.getDelta(); frame = requestAnimationFrame(animate); } };
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else resume(); };
  const restore = (event: PageTransitionEvent) => {
    if (!event.persisted) return;

    resize();
    resume();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resume(); else { cancelAnimationFrame(frame); frame = 0; }
  }, { rootMargin: '80px' });
  const pointer = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.35;
    pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.2;
  };
  const leave = () => { pointerX = pointerY = 0; };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host); resize(); observer.observe(host);
  host.addEventListener('pointermove', pointer, { passive: true });
  host.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pageshow', restore);
  host.dataset.ready = 'true';
  return () => {
    disposed = true; cancelAnimationFrame(frame); observer.disconnect(); resizeObserver.disconnect();
    host.removeEventListener('pointermove', pointer); host.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pageshow', restore);
    mixers.forEach(mixer => mixer.stopAllAction());
    const textures = new Set<import('three').Texture>();
    scene.traverse(item => {
      if (!(item instanceof THREE.Mesh)) return;
      item.geometry.dispose();
      (Array.isArray(item.material) ? item.material : [item.material]).forEach(material => {
        Object.values(material).forEach(value => { if (value instanceof THREE.Texture) textures.add(value); });
        material.dispose();
      });
    });
    textures.forEach(texture => texture.dispose()); renderer.dispose();
  };
}
