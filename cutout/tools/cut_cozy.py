#!/usr/bin/env python3
"""Cut the Cozy Trio turnaround sheet into one transparent PNG per character and view.

    python3 -I cutout/tools/cut_cozy.py <turnaround.png> cutout/art/cozy

The sheet is 3 rows (blue, purple, gray) of 7 views. Background is removed by flood
fill from the border, so white sneakers and pale faces (enclosed by ink outlines) stay.
Writes <character>_<view>.png plus manifest.json (size and ground anchor per sprite).
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt

CHARS = ["blue", "purple", "gray"]
VIEWS = ["front", "back", "sideR", "sideL", "threeQ", "lookUp", "headDown"]  # sideR faces right


def foreground_mask(rgb):
    """True where the pixel belongs to a character (not the white page)."""
    # the page has a faint pale glow around the art, so go below pure white; ink outlines
    # keep the flood from entering faces and sneakers
    near_white = (rgb.min(axis=2) >= 205).astype(np.uint8)
    n, labels = cv2.connectedComponents(near_white, connectivity=4)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    bg = np.isin(labels, border) & (near_white == 1)
    fg = (~bg).astype(np.uint8)
    # the source art has a pale rim around loose hair: peel light pixels off the outer edge,
    # a layer at a time, until the edge reaches solid colour (ink and fills are darker)
    # only near-white, colourless pixels: cream skin (profile faces have no outline) must stay
    mx, mn = rgb.max(axis=2).astype(np.int32), rgb.min(axis=2).astype(np.int32)
    light = (mn > 175) & ((mx - mn) < 0.09 * np.maximum(mx, 1))
    ring = np.ones((3, 3), np.uint8)
    for _ in range(8):
        edge = (fg == 1) & (cv2.dilate((fg == 0).astype(np.uint8), ring) == 1)
        peel = edge & light
        if not peel.any():
            break
        fg[peel] = 0
    # drop specks, keep real parts
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    keep = np.zeros_like(fg)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] >= 120:
            keep[lab == i] = 1
    return keep


def defringe(rgb, mask):
    """Edge pixels blended with the white page look pale. Repaint the outer 2px band with
    the colour of the nearest solid interior pixel, so cut-outs show no light halo."""
    solid = cv2.erode(mask, np.ones((3, 3), np.uint8), iterations=2).astype(bool)
    if not solid.any():
        return rgb
    _, idx = distance_transform_edt(~solid, return_indices=True)
    nearest = rgb[idx[0], idx[1]]
    out = np.where(solid[..., None], rgb, nearest)
    # hair zone: the pale rim runs a few pixels deep, so repaint light pixels within 4px of
    # the edge too. Ink outlines are dark and stay; skin is repainted with skin.
    deep = cv2.erode(mask, np.ones((3, 3), np.uint8), iterations=4).astype(bool)
    if deep.any():
        _, idx = distance_transform_edt(~deep, return_indices=True)
        nearest = rgb[idx[0], idx[1]]
        zone = np.arange(rgb.shape[0])[:, None] < 0.4 * rgb.shape[0]
        fix = mask.astype(bool) & ~deep & (rgb.min(axis=2) > 150) & zone
        out = np.where(fix[..., None], nearest, out)
    return out


def spans(profile, min_gap):
    """Runs of non-zero in a 1-D profile, merging runs separated by less than min_gap."""
    idx = np.flatnonzero(profile > 0)
    if idx.size == 0:
        return []
    out, start, prev = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - prev > min_gap:
            out.append((start, prev + 1))
            start = i
        prev = i
    out.append((start, prev + 1))
    return out


def main(src, dst):
    bgr = cv2.imread(src, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f"cannot read {src}")
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    fg = foreground_mask(rgb)
    rows = spans(fg.sum(axis=1), 12)
    if len(rows) != 3:
        raise SystemExit(f"expected 3 character rows, found {len(rows)}: {rows}")
    # soft alpha: 1px feather on the cut edge
    alpha = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 0.8)
    alpha = np.clip((alpha - 0.15) / 0.7, 0, 1)
    out_dir = Path(dst)
    out_dir.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for ci, (y0, y1) in enumerate(rows):
        profile = fg[y0:y1].sum(axis=0)
        cols = spans(profile, 4)
        # views that almost touch come out as one group: split it at its thinnest column
        while len(cols) < len(VIEWS):
            k = max(range(len(cols)), key=lambda i: cols[i][1] - cols[i][0])
            a, b = cols[k]
            lo, hi = a + int((b - a) * .3), a + int((b - a) * .7)
            cut = lo + int(np.argmin(profile[lo:hi]))
            cols[k:k + 1] = [(a, cut), (cut, b)]
        if len(cols) != len(VIEWS):
            raise SystemExit(f"row {CHARS[ci]}: expected {len(VIEWS)} views, found {len(cols)}: {cols}")
        for vi, (x0, x1) in enumerate(cols):
            # keep only this view: drop slivers of a neighbour that the column cut clipped
            sub = np.zeros_like(fg)
            sub[y0:y1, x0:x1] = fg[y0:y1, x0:x1]
            n, lab, stats, _ = cv2.connectedComponentsWithStats(sub, connectivity=8)
            big = stats[1:, cv2.CC_STAT_AREA].max()
            for i in range(1, n):
                if stats[i, cv2.CC_STAT_AREA] < 0.08 * big:
                    sub[lab == i] = 0
            sub = sub[y0:y1, x0:x1]
            ys = np.flatnonzero(sub.sum(axis=1))
            ty0, ty1 = y0 + ys[0], y0 + ys[-1] + 1
            pad = 4
            ty0, ty1, tx0, tx1 = max(ty0 - pad, 0), min(ty1 + pad, rgb.shape[0]), max(x0 - pad, 0), min(x1 + pad, rgb.shape[1])
            keepmask = np.zeros_like(fg)
            keepmask[y0:y1, x0:x1] = sub
            tile_fg = keepmask[ty0:ty1, tx0:tx1]
            tile_a = alpha[ty0:ty1, tx0:tx1] * tile_fg
            tile_rgb = defringe(rgb[ty0:ty1, tx0:tx1], tile_fg)
            tile = np.dstack([tile_rgb, (tile_a * 255).astype(np.uint8)])
            name = f"{CHARS[ci]}_{VIEWS[vi]}"
            cv2.imwrite(str(out_dir / f"{name}.png"), cv2.cvtColor(tile, cv2.COLOR_RGBA2BGRA))
            # anchor = bottom centre of the shoes, in sprite pixels
            fgt = tile_fg
            ax = float(np.flatnonzero(fgt[-pad - 12:-pad].sum(axis=0)).mean()) if fgt[-pad - 12:-pad].any() else tile.shape[1] / 2
            manifest[name] = {"w": int(tile.shape[1]), "h": int(tile.shape[0]), "ax": round(ax, 1), "ay": int(tile.shape[0] - pad)}
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=1))
    print(f"wrote {len(manifest)} sprites to {out_dir}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
