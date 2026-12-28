"""The dragon is too long for the sheets of the engine: beside each other he would come out a third as sharp as the hill.
So each of his positions is a painting of its own, as large as it goes, and this puts them together again.

    python art/large.py draw     after `npm run art -- sources`: what is painted over, and what is asked for
    python art/large.py sheet    after painting: the sheet that `npm run art -- cut` looks for

`look/see-<position>.png` is made with `npm run art -- see dragon <position>`, one after the other."""

import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageFilter

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "full"))
PAPER = (0xE9, 0xE2, 0xD0)
SEED = 4


def ink(picture):
    """What is not paper."""
    a = np.asarray(picture.convert("RGB")).astype(int)
    return np.abs(a - np.array(PAPER)).sum(2) > 30


def box(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def see(position):
    return Image.open(f"look/see-{position}.png").convert("RGB")


def style():
    plan = open("../plan.ts").read()
    return re.search(r"style:\s*'([^']+)'", plan).group(1)


def job(jobs, name, prompt, size=(1344, 752)):
    out = f"paintings/{name}.webp"
    jobs[:] = [one for one in jobs if one["out"] != out]
    jobs.append(
        {"out": out, "images": [f"sources/{name}.png"], "prompt": prompt, "w": size[0], "h": size[1], "seed": SEED}
    )


WHO = (
    "It is a very large, old, gentle, wingless dragon of the fairy tales. He has a long heavy body with a round belly, "
    "a strong curved neck, a long scaly head with a broad round snout and a smooth forehead. Scales from the snout to "
    "the tail, deep blue on the back, the sides, the legs and the head, turning into tender green on the throat and the "
    "belly. Two long pointed ears of thin skin between three ribs, blue outside and pale pink inside, laid back over the "
    "neck. One row of ochre-yellow pointed plates from the forehead over the neck and the back to the end of the tail, "
    "which ends in one yellow spike. One small white tooth. Big soft paws with four pale claws. A long strip of thick "
    "red flannel is wound twice round his neck and tied in a knot at the back, with two short ends."
)
DOES = {
    "red-stands": "stands on his four legs, with his tail stretched out behind him",
    "red-rears": "rears up on his hind legs with both forepaws in the air, his mouth open in surprise",
    "red-sleeps": "lies flat on the ground and sleeps, with his chin on the ground between his forepaws, his eyes shut, and his ears laid back",
}


def draw():
    jobs = json.load(open("jobs.json"))
    # The flannel is drawn round the neck of the finished dragon, and only that is painted.
    flannel = np.abs(np.asarray(see("red-rest")).astype(int) - np.asarray(see("rest")).astype(int)).sum(2) > 24
    mask = Image.fromarray((flannel * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    finished = Image.open("paintings/film-dragon-look.webp").convert("RGB")
    by = [round(v) for v in np.subtract(box(ink(Image.open("sources/film-dragon-look.png"))), box(ink(see("rest"))))]
    assert max(map(abs, by)) < 3, f"the drawings are not in the same place: {by}"
    finished.paste(see("red-rest"), (0, 0), mask)
    finished.save("sources/large-red-rest.png")
    job(
        jobs,
        "large-red-rest",
        f"Finish this {style()}. Something in it is still only a flat simple shape without any paint on it: a long strip "
        "of thick soft red flannel that is wound twice round the neck of the dragon and tied in a knot at the back of his "
        "neck, with two short ends. Repaint it with visible brushwork and all the detail of its material: soft folds, "
        "seams, a gathered edge, lighter on top and dark in the folds. It keeps its place, size and outline. Everything "
        "else is finished already and stays exactly as it is.",
    )
    if os.path.exists("paintings/large-red-rest.webp"):
        red = Image.open("paintings/large-red-rest.webp").convert("RGB")
        a, b, c, d = box(ink(red))
        for position, does in DOES.items():
            drawn = see(position)
            left, top, right, bottom = box(ink(drawn))
            size = (1344, 1152)
            page = Image.new("RGB", size, PAPER)
            small = red.crop((a - 4, b - 4, c + 4, d + 4))
            half = 0.52
            small = small.resize((round(small.width * half), round(small.height * half)), Image.LANCZOS)
            page.paste(small, (40, 24))
            one = drawn.crop((left - 4, top - 4, right + 4, bottom + 4))
            room = (size[0] - 60, size[1] - small.height - 70)
            grow = min(room[0] / one.width, room[1] / one.height)
            if position == "red-rears":
                # He is high and has room beside the small one.
                grow = min(room[0] / one.width, (size[1] - 60) / one.height, 0.95)
            one = one.resize((round(one.width * grow), round(one.height * grow)), Image.LANCZOS)
            page.paste(one, (size[0] - one.width - 24, size[1] - one.height - 24))
            page.save(f"sources/large-{position}.png")
            job(
                jobs,
                f"large-{position}",
                f"One and the same dragon is seen twice. The small one above is finished, and the large one below is only "
                f"a simple flat doll. Paint the large one as well, as {style()}, in soft even light, with real anatomy, "
                f"with muscles under the skin, so that it is the same one as the finished one, with exactly the same head, "
                f"skin, plates, flannel and colours. The large one {does}. {WHO} Keep every position, the direction in "
                "which each one looks, the size and the place exactly as they are. There are exactly as many figures as in "
                "the drawing. The background stays one flat even colour from edge to edge, clean and empty.",
                size,
            )
    # The other eye is hardly seen, so he blinks as he does when he is calm.
    jobs[:] = [one for one in jobs if "face-hungry-blink" not in one["out"]]
    for one in jobs:
        # One eye is what this feeling is about.
        if "face-hungry" in one["out"]:
            one["prompt"] = one["prompt"].replace(
                "Now it is hungry. That is seen from far away.",
                "Now its large eye in the middle is shut, with the heavy scaly lid all the way down, and it waits politely.",
            ).replace("Both eyes are shut.", "")
    json.dump(jobs, open("jobs.json", "w"), indent=1, ensure_ascii=False)
    print("\n".join(one["out"] for one in jobs if not os.path.exists(one["out"])))


if __name__ == "__main__":
    {"draw": draw}[sys.argv[1]]()
