// The world: every thing in Aurik X is an entity made of optional components.
// Add a new behaviour by adding a component here + a system in src/systems.
import { World } from 'miniplex';
import type * as THREE from 'three';

export type Collider =
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'box'; x0: number; x1: number; z0: number; z1: number };

export type Entity = {
  id?: string;                 // plant tag, e.g. "LT-103"
  prefab?: string;             // which prefab built it
  object3d?: THREE.Object3D;   // visual root
  position?: { x: number; z: number };
  colliders?: Collider[];      // where the player can't walk
  liquid?: { stage: number; o2: number; ph: number; cn: number; x: number; slurry?: THREE.Mesh };
  machine?: { role: string; output: number; lamp?: THREE.Mesh };
  actionPoint?: { x: number; z: number }; // where the operator stands to use it
  tag?: { label: string; y: number; watchO2?: boolean; alarm?: string | null; el?: HTMLDivElement };
  interactable?: { radius: number; label: string; action: string; priority: number };
  spin?: { obj: THREE.Object3D; speed: number };
  nightLight?: { light: THREE.PointLight; max: number; bulb?: THREE.Mesh };
  player?: { speed: number; run: number; rig: Record<string, THREE.Object3D> };
};

export const world = new World<Entity>();
export const byId = (id: string) => { for (const e of world.entities) if (e.id === id) return e; return undefined; };
