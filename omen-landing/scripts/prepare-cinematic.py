"""Rebuild the lossless reference atlas; needs Pillow, never alters the source GIF."""
from pathlib import Path
import hashlib
from PIL import Image

root = Path(__file__).resolve().parents[1] / 'public/cinematic/approved'
source = root / 'reference.gif'
assert hashlib.sha256(source.read_bytes()).hexdigest() == 'fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4'
image = Image.open(source)
assert image.size == (358, 358) and image.n_frames == 12
atlas = Image.new('RGB', (358 * 4, 358 * 3), (3, 3, 1))
for index in range(image.n_frames):
    image.seek(index)
    assert image.info['duration'] == 350
    background = Image.new('RGBA', image.size, (3, 3, 1, 255))
    background.alpha_composite(image.convert('RGBA'))
    atlas.paste(background.convert('RGB'), ((index % 4) * 358, (index // 4) * 358))
atlas.save(root / 'frames.webp', lossless=True)
print('Verified original SHA-256 and all 12 timings; wrote lossless original-frame atlas.')
