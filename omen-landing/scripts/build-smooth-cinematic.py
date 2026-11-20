"""Build a graded RIFE-interpolated reference video, preserving the original GIF.

Offline only: Python with Pillow, numpy, OpenCV; official rife-ncnn-vulkan executable
and rife-v4.6 model. No neural inference runs in the browser. Not a new 3D master.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / 'public/cinematic/approved'
SOURCE_HASH = 'fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4'


def grade(frame):
    """Reveal midtone detail, keep true black, intensify blood without clipping whites."""
    value = np.maximum(frame.astype(np.float32) - 3, 0) / 252
    value = (1 - np.exp(-2 * np.power(value, .86))) / (1 - np.exp(-2))
    hsv = cv2.cvtColor(np.uint8(np.clip(value * 255, 0, 255)), cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:, :, 1] *= 1.35
    result = cv2.cvtColor(np.uint8(np.clip(hsv, 0, 255)), cv2.COLOR_HSV2BGR).astype(np.float32)
    result[:, :, 2] *= 1.12
    result[:, :, 1] *= .96
    return np.uint8(np.clip(result, 0, 255))


def originals():
    source = ROOT / 'reference.gif'
    assert hashlib.sha256(source.read_bytes()).hexdigest() == SOURCE_HASH
    gif = Image.open(source)
    assert gif.size == (358, 358) and gif.n_frames == 12
    result = []
    for index in range(12):
        gif.seek(index)
        assert gif.info['duration'] == 350
        background = Image.new('RGBA', gif.size, (3, 3, 1, 255))
        background.alpha_composite(gif.convert('RGBA'))
        result.append(grade(cv2.cvtColor(np.array(background.convert('RGB')), cv2.COLOR_RGB2BGR)))
    return result


def encode(frames, path):
    writer = cv2.VideoWriter(str(path), cv2.VideoWriter_fourcc(*'avc1'), 60, (358, 358))
    if not writer.isOpened():
        raise RuntimeError('This OpenCV build cannot encode browser H.264')
    try:
        for frame in frames:
            writer.write(frame)
    finally:
        writer.release()
    capture = cv2.VideoCapture(str(path))
    assert capture.isOpened()
    count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = capture.get(cv2.CAP_PROP_FPS)
    capture.release()
    assert count == 252 and fps == 60, (count, fps)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--rife', type=Path, required=True)
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--work', type=Path)
    args = parser.parse_args()
    work = args.work or Path(tempfile.mkdtemp(prefix='omen-rife-'))
    input_dir = work / 'input'
    output_dir = work / 'interpolated'
    input_dir.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(parents=True, exist_ok=True)
    source = originals()
    # The corruption frame is a cut, not character movement; never interpolate it.
    for index, image in enumerate(source[:11]):
        cv2.imwrite(str(input_dir / f'{index:04}.png'), image)
    command = [str(args.rife.resolve()), '-i', str(input_dir.resolve()), '-o', str(output_dir.resolve()),
               '-m', str(args.model.resolve()), '-n', '231', '-g', '0', '-j', '1:2:2', '-z']
    subprocess.run(command, check=True, cwd=args.rife.resolve().parent)
    paths = sorted(output_dir.glob('*.png'))
    assert len(paths) == 231, len(paths)
    frames = [cv2.imread(str(path)) for path in paths]
    assert all(frame is not None and frame.shape == (358, 358, 3) for frame in frames)
    # RIFE must preserve every original pose at its original 350 ms timestamp.
    for index in range(11):
        assert np.array_equal(frames[index * 21], source[index]), f'Key pose drift: {index}'
    assert len({image.tobytes() for image in frames}) > 200, 'Output merely duplicates source frames'
    frames.extend([source[11]] * 21)
    target = ROOT / 'omen-interpolated.mp4'
    encode(frames, target)
    print(json.dumps({'path': str(target), 'frames': len(frames), 'fps': 60, 'seconds': 4.2,
                      'dimensions': [358, 358], 'bytes': target.stat().st_size,
                      'kind': 'neural-interpolated-reference', 'original_sha256': SOURCE_HASH}, indent=2))


if __name__ == '__main__':
    main()
