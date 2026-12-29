"""The dragon is too long for the sheets of the engine: beside each other he would come out a third as sharp as the hill.
So each of his positions is a painting of its own, as large as it goes, and this puts them together again.

    python art/large.py draw     after `npm run art -- sources`: what is painted over, and what is asked for
    python art/large.py sheet    after painting: the sheet that `npm run art -- cut` looks for
    python art/large.py cast     after `sources`: everybody else on two pages, instead of on nine
    python art/large.py apart    after painting: each of them on a first sheet of their own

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
    return np.abs(a - a[2, 2]).sum(2) > 30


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


def drawn_flannel():
    """Where the flannel is in the drawing."""
    of = np.abs(np.asarray(see("red-rest")).astype(int) - np.asarray(see("rest")).astype(int)).sum(2) > 24
    return Image.fromarray((of * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))


def dressed():
    """The finished dragon with the painted flannel on him. All the rest of that painting is thrown away: he had turned
    grey in it, and his belly yellow."""
    painting = Image.open("paintings/large-red-rest.webp").convert("RGB")
    finished = Image.open("paintings/film-dragon-look.webp").convert("RGB")
    drawn = np.asarray(drawn_flannel())
    a = np.asarray(painting).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # His plates are orange beside it, and stay his own.
    red = (r - np.maximum(g, b) > 38) & (r > 70) & (g - b < 34)
    # Its frayed ends reach out of the drawing, and the ink around it and in its folds is dark.
    grown = Image.fromarray(drawn).filter(ImageFilter.MaxFilter(5))
    wide = Image.fromarray(drawn).filter(ImageFilter.MaxFilter(75))
    dark = a.sum(2) < 270
    mask = (drawn > 0) | ((np.asarray(grown) > 0) & (red | dark)) | ((np.asarray(wide) > 0) & red)
    mask = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
    # The same red as in the drawing: he is to be seen from the next hill.
    cloth = np.asarray(mask) > 0
    goal = np.asarray(see("red-rest")).astype(float)[drawn > 0].reshape(-1, 3)
    goal = np.median(goal[goal[:, 0] > 120], axis=0)
    has = np.median(a[cloth & red], axis=0)
    a[cloth] = np.clip(a[cloth] * (0.35 + 0.65 * goal / has), 0, 255)
    painting = Image.fromarray(a.astype(np.uint8))
    out = finished.copy()
    out.paste(painting, (0, 0), mask.filter(ImageFilter.GaussianBlur(0.8)))
    return out, mask


def draw():
    jobs = json.load(open("jobs.json"))
    # The flannel is drawn round the neck of the finished dragon, and only that is painted.
    mask = drawn_flannel()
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
        red, _ = dressed()
        red.save("paintings/dressed-red-rest.webp", quality=97)
        a, b, c, d = box(ink(Image.open("sources/large-red-rest.png")))
        places = {}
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
            at = (size[0] - one.width - 24, size[1] - one.height - 24)
            page.paste(one, at)
            places[position] = [at[0] + 4 * grow, at[1] + 4 * grow, (right - left) * grow, (bottom - top) * grow]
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
        json.dump(places, open("sources/large.json", "w"), indent=1)
    # The other eye is hardly seen, so he blinks as he does when he is calm.
    jobs[:] = [one for one in jobs if "face-hungry-blink" not in one["out"] and "film-dragon-1" not in one["out"]]
    for one in jobs:
        # One eye is what this feeling is about.
        if "face-hungry" in one["out"]:
            one["prompt"] = one["prompt"].replace(
                "Now it is hungry. That is seen from far away.",
                "Now its large eye in the middle is shut, with the heavy scaly lid all the way down, and it waits politely.",
            ).replace("Both eyes are shut.", "")
    json.dump(jobs, open("jobs.json", "w"), indent=1, ensure_ascii=False)
    print("\n".join(one["out"] for one in jobs if not os.path.exists(one["out"])))


# Several of them on one page, each as large as it goes there. In a page of their own they would only waste paper and time.
PAGES = {
    "cast-people": (
        ["george", "innkeeper", "charlotte", "mother", "father"],
        "Five people of an English village about the year 1500 stand side by side, all seen from the side with the "
        "whole body, from the head to the feet, turned partly towards us, so that the chest, both shoulders and both eyes "
        "of each are seen. From left to right: first St George, a slim young knight "
        "with a kind tired face, blue eyes and smooth fair hair to the collar, in plain steel armour under a plain cream "
        "linen tabard, with a brown belt, a brass buckle and a small folded paper with writing behind the belt. Then an "
        "innkeeper of fifty, short and very round, bald, with one ring of brown curls at the back of his head, red cheeks, "
        "a rust-brown shirt with rolled-up sleeves, bare forearms, and a long white apron over his big belly. Then a girl "
        "of nine with green eyes, two auburn plaits with yellow bows, a dress of old rose and a white pinafore. Then a "
        "woman of forty in a white linen cap, a long blue dress and a cream apron with one square light blue patch. Then "
        "an old shepherd with grey hair, a short grey beard, a waistcoat of cream sheepskin, a green shirt, brown breeches "
        "and boots.",
    ),
    "cast-beasts": (
        ["horse", "knight", "princess", "hen"],
        "Four different figures, all seen from the side. On the left a big calm white horse with a long grey mane and "
        "tail, a dark green saddle blanket with one yellow stripe, a brown saddle and bridle, and long white hair over dark "
        "hooves. In the middle the same white horse once more, with St George on it: a slim young knight with a kind face, "
        "a bare head and smooth fair hair to the collar, in plain steel armour and a plain cream linen tabard, who holds a "
        "long wooden spear with a steel point and a small yellow pennant. On the right above, a grey badger with a white "
        "face, one broad black stripe over the eye and a black nose, with a white lace curtain with a pattern of ferns over "
        "his back and his head, and short dark feet. On the right below, a plump brown hen with an orange-red comb and "
        "yellow legs.",
    ),
}
# In parts of the page: left, top, right, bottom.
ROOMS = {
    "horse": (0, 0.22, 0.41, 1),
    "knight": (0.41, 0, 0.72, 1),
    "princess": (0.72, 0.08, 1, 0.52),
    "hen": (0.76, 0.56, 0.97, 0.97),
}
TALL = {"george": 366, "innkeeper": 318, "charlotte": 252, "mother": 340, "father": 366}


def cast():
    """After `npm run art -- sources`: the pages with several figures, instead of a first sheet for each."""
    jobs = json.load(open("jobs.json"))
    places = {}
    for page, (who, words) in PAGES.items():
        drawn = {name: Image.open(f"sources/film-{name}-look.png").convert("RGB") for name in who}
        bounds = {name: box(ink(picture)) for name, picture in drawn.items()}
        sheet = Image.new("RGB", (1344, 752), drawn[who[0]].getpixel((2, 2)))
        x = 0
        for name in who:
            a, b, c, d = bounds[name]
            if name in ROOMS:
                left, top, right, bottom = [v * s for v, s in zip(ROOMS[name], (1344, 752, 1344, 752))]
                grow = min((right - left - 36) / (c - a), (bottom - top - 36) / (d - b))
                at = ((left + right - (c - a) * grow) / 2, bottom - 18 - (d - b) * grow)
            else:
                # They stay as tall beside each other as they are.
                grow = 700 * TALL[name] / 366 / (d - b)
                at = (x, 752 - 24 - (d - b) * grow)
                x += (c - a) * grow
            places[name] = [page, *at, (c - a) * grow, (d - b) * grow]
        if x:
            gap = (1344 - x) / (len(who) + 1)
            assert gap > 14, f"no room between them on {page}: {gap}"
            for i, name in enumerate(who):
                places[name][1] += gap * (i + 1)
        for name in who:
            _, left, top, wide, high = places[name]
            one = drawn[name].crop(bounds[name]).resize((round(wide), round(high)), Image.LANCZOS)
            places[name][1:] = [round(left), round(top), one.width, one.height]
            sheet.paste(one, (round(left), round(top)))
        sheet.save(f"sources/{page}.png")
        job(
            jobs,
            page,
            f"Repaint these simple dolls as {style()}, in soft even light. {words} Give the simple shapes real anatomy, "
            "hands, folds of cloth, fur and hair, with all the detail of the materials. Keep every position, the direction "
            "in which each one looks, the size, the colours and the place exactly as they are. There are exactly as many "
            "figures as in the drawing. The background stays one flat even colour from edge to edge, clean and empty, also "
            "between the feet and right under the soles.",
        )
        for name in who:
            jobs[:] = [one for one in jobs if f"film-{name}-look" not in one["out"]]
    json.dump(places, open("sources/cast.json", "w"), indent=1)
    json.dump(jobs, open("jobs.json", "w"), indent=1, ensure_ascii=False)


def apart():
    """After painting: each of them on the first sheet that the engine expects."""
    for name, (page, x, y, w, h) in json.load(open("sources/cast.json")).items():
        if not os.path.exists(f"paintings/{page}.webp"):
            continue
        painting = Image.open(f"paintings/{page}.webp").convert("RGB")
        drawn = Image.open(f"sources/film-{name}-look.png").convert("RGB")
        a, b, c, d = box(ink(drawn))
        paper = np.median(np.asarray(painting)[:6].reshape(-1, 3), axis=0)
        out = Image.new("RGB", drawn.size, tuple(int(v) for v in paper))
        grow = (c - a) / w
        spare = 12
        piece = painting.crop((x - spare, y - spare, x + w + spare, y + h + spare))
        piece = piece.resize((round(piece.width * grow), round(piece.height * grow)), Image.LANCZOS)
        out.paste(piece, (round(a - spare * grow), round(b - spare * grow)))
        out.save(f"paintings/film-{name}-look.webp", quality=95)
        print(f"paintings/film-{name}-look.webp")


# Where each of them is on the sheet of the engine, roughly: nothing else is in these boxes.
ON_SHEET = {
    "rest": (0, 0, 428, 372),
    "red-rest": (430, 0, 850, 372),
    "red-stands": (850, 0, 1344, 372),
    "red-rears": (60, 372, 600, 752),
    "red-sleeps": (700, 520, 1300, 752),
}
BY = 3


def sheet():
    drawn = Image.open("sources/film-dragon-1.png").convert("RGB")
    places = json.load(open("sources/large.json"))
    out = Image.new("RGB", (drawn.width * BY, drawn.height * BY), PAPER)
    for position, (left, top, right, bottom) in ON_SHEET.items():
        mask = ink(drawn.crop((left, top, right, bottom)))
        edge = np.concatenate([mask[0], mask[-1], mask[:, 0], mask[:, -1]])
        assert not edge.any(), f"{position} is not where it was: look at sources/film-dragon-1.png"
        x, y, right, bottom = np.add(box(mask), (left, top, left, top))
        goal = np.array([x, y, right - x, bottom - y]) * BY
        # The drawing that was painted over, and where it was in it.
        name = {"rest": "film-dragon-look", "red-rest": "large-red-rest"}.get(position, f"large-{position}")
        if position in places:
            source = np.array(places[position])
        else:
            a, b, c, d = box(ink(Image.open(f"sources/{'film-dragon-look' if position == 'rest' else 'large-red-rest'}.png")))
            source = np.array([a, b, c - a, d - b])
        painting = dressed()[0] if position == "red-rest" else Image.open(f"paintings/{name}.webp").convert("RGB")
        grow = goal[2:] / source[2:]
        assert abs(grow[0] / grow[1] - 1) < 0.03, f"{position} has another shape now: {grow}"
        spare = 16
        a, b = source[:2] - spare / grow
        c, d = source[:2] + source[2:] + spare / grow
        piece = painting.transform(
            tuple(int(v) for v in goal[2:] + 2 * spare), Image.EXTENT, (a, b, c, d), Image.BICUBIC, fillcolor=PAPER
        )
        # Its own paper is a little lighter or darker than ours.
        pixels = np.asarray(piece).astype(int)
        border = np.concatenate([pixels[:3].reshape(-1, 3), pixels[-3:].reshape(-1, 3)])
        pixels = np.clip(pixels + (np.array(PAPER) - np.median(border, axis=0)).astype(int), 0, 255)
        out.paste(Image.fromarray(pixels.astype(np.uint8)), tuple(int(v) for v in goal[:2] - spare))
    out.save("paintings/film-dragon-1.webp", quality=95)
    print("paintings/film-dragon-1.webp", out.size)


if __name__ == "__main__":
    {"draw": draw, "sheet": sheet, "cast": cast, "apart": apart}[sys.argv[1]]()
