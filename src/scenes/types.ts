import type { Scene, SceneOf } from '../engine/schema';
import type { Palette } from '../engine/theme';

export type SceneProps<T extends Scene['type']> = { scene: SceneOf<T>; theme: Palette };
