"""Optional offline bake of three CMU takes. Requires NumPy and SciPy.

Run from the repo root: python tools/build-motion.py DIRECTORY_WITH_BVHS
See README for sources. No runtime downloads, raw recordings or Python in the site.
"""
import json
import sys
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation as Rot
from scipy.ndimage import gaussian_filter1d


def motion(path):
    hierarchy, data = path.read_text().split('MOTION')
    lines = data.strip().splitlines()
    assert abs(float(lines[1].split()[-1]) - 1 / 120) < 1e-6
    frames = np.loadtxt(lines[2:])[1:]  # omit reference T-pose
    positions, rotations, stack = {}, {}, []
    offset = 3
    for line in hierarchy.splitlines():
        words = line.strip().split()
        if not words:
            continue
        if words[0] in ('ROOT', 'JOINT', 'End'):
            name = words[1]
        if words[0] == '{':
            stack.append(name)
        if words[0] == '}':
            stack.pop()
        if words[0] == 'OFFSET':
            shift = list(map(float, words[1:]))
        if words[0] == 'CHANNELS':
            assert words[-3:] == ['Zrotation', 'Yrotation', 'Xrotation']
            r = Rot.from_euler('ZYX', frames[:, offset:offset + 3], degrees=True)
            offset += 3
            if len(stack) == 1:
                positions[name] = frames[:, :3]
                rotations[name] = r
            else:
                parent = stack[-2]
                positions[name] = positions[parent] + rotations[parent].apply(shift)
                rotations[name] = rotations[parent] * r
    return positions, rotations


def swing(v):
    """Shortest rotation taking a downward limb to v, with no axial twist."""
    axis = np.column_stack((-v[:, 2], np.zeros(len(v)), v[:, 0]))
    length = np.linalg.norm(axis, axis=1)
    angle = np.arctan2(length, -v[:, 1])
    return Rot.from_rotvec(axis * (angle / np.maximum(length, 1e-8))[:, None])


def bake(folder, clip, take, first, period, overlap, heading):
    p, r = motion(folder / (take + '.bvh'))
    turn = Rot.from_euler('y', heading, degrees=True)
    span = slice(first, first + period + overlap)
    p = {k: turn.apply(x[span]) for k, x in p.items()}

    def angles(joint):
        return (turn * r[joint][span]).as_euler('YXZ')

    def unit(v):
        return v / np.linalg.norm(v, axis=1)[:, None]

    def center(v):
        return v - v.mean(axis=0)

    fight, run = clip == 'fight', clip == 'run'
    # Remove forward travel but retain the captured lateral weight shifts.
    # Keep the boxer's lunge, scaling the track down onto the turntable.
    hip = p['Hips']
    track = center(hip[:, [0, 2]])
    if not fight:
        drift = track[period:] - track[:overlap]
        track -= np.arange(len(track))[:, None] * drift.mean(axis=0) / period
    track = center(track) / (15.5 if run else 14.5)
    # Pelvis rotation drives the legs. Split the spine's relative rotation
    # across two joints and keep gaze in world space, independent of punches.
    pelvis = Rot.from_euler('YXZ', angles('Hips') * [0.79, 0.5, 0.66])
    across = p['LeftArm'] - p['RightArm']
    yaw = np.arctan2(-across[:, 2], across[:, 0])
    thorax = angles('Spine1')
    thorax[:, 0] = yaw if fight else 1.32 * center(yaw)
    thorax[:, 1] += 0.04 if run else 0.022
    thorax[:, 2] += 0.33 * unit(across)[:, 1]
    chest = Rot.from_euler('YXZ', thorax)
    spine = (pelvis.inv() * chest).as_rotvec()
    face = angles('Head')
    face[:, 1] = center(face[:, 1]) * 0.76 + (0.085 if fight else 0.035 if run else 0)
    gaze = Rot.from_euler('YXZ', face * [0.74, 1, 0.66])
    # Each row stores root XZ in leg lengths, then local rotation vectors
    # for pelvis, trunk, head and each arm, forearm, thigh, shin and shoe.
    row = [track, pelvis.as_rotvec(), spine, (chest.inv() * gaze).as_rotvec()]
    for side, sign in [('Right', -1), ('Left', 1)]:
        def limb(a, b):
            return unit(p[side + b] - p[side + a])
        upper = chest.inv().apply(limb('Arm', 'ForeArm'))
        lower = chest.inv().apply(limb('ForeArm', 'Hand'))
        # Leave clearance for the wide shirts, hair and larger heads.
        upper[:, 0] += sign * (0.12 if fight else 0.15)
        if fight:
            upper[:, 2] += 0.14
            lower[:, 2] += 0.11
        arm = swing(upper)
        elbow = swing(arm.inv().apply(lower))
        thigh = swing(pelvis.inv().apply(limb('UpLeg', 'Leg')))
        knee = swing((pelvis * thigh).inv().apply(limb('Leg', 'Foot')))
        # Derive pitch from the toe vector to avoid Euler flips at toe-off.
        toe = limb('Foot', 'ToeBase')
        pitch = np.arctan2(-toe[:, 1], toe[:, 2]) - (0.42 if fight else 0.29)
        pitch = np.clip(pitch, -0.32, 1.92) * (0.78 if run else 0.69)
        foot_yaw = angles(side + 'Foot')[:, 0] * 0.82 if fight else toe[:, 0] * 0.48
        foot = Rot.from_euler('YX', np.column_stack((foot_yaw, pitch)))
        ankle = (pelvis * thigh * knee).inv() * foot
        row.extend(j.as_rotvec() for j in (arm, elbow, thigh, knee, ankle))
    samples = np.column_stack(row)
    # Match the guarded stance / same footfall across the wrap, then filter
    # cyclically before resampling. Keeps the ballistic part of the hit sharp.
    t = np.linspace(0, 1, overlap)[:, None]
    samples[:overlap] = samples[period:] + (samples[:overlap] - samples[period:]) * t*t*(3-2*t)
    samples = gaussian_filter1d(samples[:period], 1.65, axis=0, mode='wrap')
    assert np.max(np.abs(np.roll(samples, 1, axis=0) - samples)) < 0.32, clip
    return np.rint(samples[::4] * 1000).astype(int).tolist()


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    clips = {
        'walk': bake(folder, 'walk', '08_03', 72, 124, 18, 0),
        'run': bake(folder, 'run', '09_01', 11, 88, 14, 0),
        'fight': bake(folder, 'fight', '14_01', 890, 204, 32, 48),
    }
    Path('src/desk/capture.json').write_text(json.dumps(clips, separators=(',', ':')) + '\n')
