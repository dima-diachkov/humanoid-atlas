const repo = 'https://github.com/berkeley-humanoids/lite_description';
export const liteRevision = 'adfa06d0a9eedae8fef732f78dcd4a36b15d8f21';
export const liteFolder = repo + '/tree/' + liteRevision + '/lite_description/robots/lite';
export const liteUrdf = liteFolder.replace('/tree/', '/blob/') + '/urdf/lite.urdf';
export const liteGlb = '/models/lite-v2-left-knee.glb';
export const pitchLimit = 2.35619;
export const maxFlexion = Math.round(pitchLimit * 180 / Math.PI);
export const flexionRadians = (degrees: number) => Math.min(pitchLimit, Math.max(0, degrees * Math.PI / 180));

// Link masses are simulation inputs. The visual mesh may merge several physical parts.
export const liteLinks = [
  {
    id: 'left_hip_yaw', label: 'Thigh', color: '#c3cfda', mass: 1.54, boundsMm: [117, 252, 110],
    description: 'The upper link holds the knee axis in place. It stays fixed as you bend the joint.',
    materialId: 'material-housing', anchor: [0, 0.13, 0.055],
  },
  {
    id: 'left_knee_pitch', label: 'Knee carrier', color: '#f49454', mass: 0.23, boundsMm: [103, 123, 94],
    description: 'This link rotates about the knee pitch axis. It connects the thigh to the shank through a second joint, held at zero yaw here.',
    materialId: 'material-housing', anchor: [0.01, -0.024, 0.049],
  },
  {
    id: 'left_ankle_yaw', label: 'Shank', color: '#619ba4', mass: 1.03, boundsMm: [95, 277, 91],
    description: 'The lower link extends toward the ankle. It follows the knee carrier through flexion while its own yaw stays fixed.',
    materialId: 'material-housing', anchor: [0.02, -0.215, 0.042],
  },
] as const;
export type LiteLink = typeof liteLinks[number];
