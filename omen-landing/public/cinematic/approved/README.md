# Approved cinematic reference and interpolated playback

User-supplied source: Ghostly Hag Jump-Scare Animation (1).gif. The original GIF is copied unchanged; it is not downloaded during playback. SHA-256: fe9b7c23f437be282ff3976833d8cf8cfa756fa6fc744c9ef8c847245e63e0d4.

frames.webp is a lossless 4×3 atlas of the twelve full decoded 358×358 frames, composited over #030301 to honor transparency. Every cell is pixel-identical to the corresponding composited source frame. All frames last 350 ms (4.2 seconds total). This is the approved reference prototype, not continuous 24–30 fps animation. No upscaling, interpolation, stock imagery or character transforms are applied to create motion.

Regenerate using `python3 scripts/prepare-cinematic.py` from omen-landing (Pillow required for this offline utility only; no runtime dependency).

## Current default: smooth interpolated reference

`omen-interpolated.mp4` is the active playback asset: browser H.264, 60 fps, 252 frames, 4.2 seconds, 358×358, 200,809 bytes. RIFE v4.6 with temporal averaging produces 211 distinct character frames, preserving all eleven graded source key poses at their original timestamps. The final hand and corruption holds retain their source duration. The original corruption cut is not interpolated into the character. This is neural interpolation of the approved reference, not a newly generated or rigged 3D master. Some inferred fine detail remains limited by the sparse source.

The grade raises midtone visibility while retaining black, increases saturation by 35%, and strengthens red definition. This makes the approaching foreground hand clearer without adding CSS character zooms or changing character identity. No higher source resolution is claimed.

`referenceVideo` selects this silent video; the intro's scoped prototype sound follows media time. `productionVideo`, when supplied, takes precedence and uses its own embedded soundtrack. With both fields absent, the original atlas remains available for development/reference comparisons.

Offline rebuild (Pillow, numpy and OpenCV; official RIFE executable/model required):

```sh
python3 scripts/build-smooth-cinematic.py --rife /path/to/rife-ncnn-vulkan --model /path/to/rife-v4.6 --work /path/to/temporary-output
```

RIFE's local GPU inference requires access to Metal on macOS. The CPU path in the tested 20221029 utility produced corrupted output and must not be substituted silently. No neural dependencies are installed in the website.

## Production video replacement

Set `productionVideo` in media.json to `{ "mp4": "/cinematic/approved/omen-master.mp4", "webm": "/cinematic/approved/omen-master.webm" }`; omit webm if unavailable. Add those media files at the corresponding public paths. Rebuild and perform all video acceptance tests before claiming production completion. Do not rename the GIF to a video extension or encode repeated stills as a production replacement.

Video playback uses actual HTML media currentTime and ended/error events. Embedded master audio replaces prototype synthesis. Prepare a matching near-black ending with corruption already included; the website adds only the 600 ms reveal. Required deliverable: approximately five seconds, 1920×1080, 24–30 distinct fps, preserved character identity/anatomy and actual physical hand/face motion. MP4 H.264/yuv420p fast-start, optional VP9 WebM, licensed/original synchronized audio. See docs/specs/05-signature-cinematic-opening/design.md for the full external production contract.
