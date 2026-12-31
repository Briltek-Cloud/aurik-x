// Shared game context passed to every system.
import type * as THREE from 'three';
import type { Stage } from '../render/stage';
import type { Scenario, Difficulty, Flags, Theme } from './config';
import type { Shift } from '../sim/shift';
import type { Entity, Collider } from './world';
import type { QualityName } from './quality';
import type { Progress } from '../sim/progress';

export type Settings = { plantSounds: boolean; music: boolean; voice: boolean; captions: boolean; waypointArrow: boolean; equipmentTags: boolean; difficulty: string };
export type Game = {
  stage: Stage; scene: THREE.Scene; camera: THREE.PerspectiveCamera;
  scenario: Scenario; difficulty: Difficulty; flags: Flags; theme: Theme; settings: Settings; quality: QualityName;
  shift: Shift; player: Entity & { object3d: THREE.Object3D }; camYaw: number; colliders: Collider[];
  action: { label: string; run: () => void } | null; shot: number | null; paused: boolean; speed: number; tutorial: boolean; hadTutorial: boolean; progress: Progress; nickname: string; darkness: number; fps: number; version: string;
  animateScenery: (t: number, air: number) => void;
};
