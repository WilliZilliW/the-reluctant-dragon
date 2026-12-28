"""Paints what `art.mjs sources` has drawn: `python paint.py <folder of the model> <folder of the plan>`.

The model is FLUX.2 klein 4B (black-forest-labs/FLUX.2-klein-4B, Apache-2.0). It is free, needs no account and no graphics
card, and takes about five minutes for a picture on four processor cores and 16 GB of memory. The model is 15 GB.

    pip install torch diffusers transformers accelerate pillow
    hf download black-forest-labs/FLUX.2-klein-4B --local-dir model

Every picture that is asked for is in `jobs.json`: the words, the drawings that are looked at, the size and the seed. A
painting that is there already is not made again. `art.mjs again <name>` puts it aside, and then it comes with another seed.

While it paints, names can be written into `queue.txt` in the folder of the plan, one on a line: they come when the others
are done. An empty file `stop` there ends the work after the picture that is being painted."""
import gc
import glob
import json
import os
import sys
import time

import torch
from diffusers import Flux2KleinPipeline
from PIL import Image

MODEL = os.path.abspath(sys.argv[1])
SELF = os.path.abspath(__file__)
os.chdir(sys.argv[2])
only = sys.argv[3:]
os.makedirs("paintings", exist_ok=True)
jobs = [
    job
    for job in json.load(open("jobs.json"))
    if not os.path.exists(job["out"]) and (not only or any(name in job["out"] for name in only))
]
for job in jobs:
    # Every one that has been turned down stands for a seed that did not do.
    name = os.path.splitext(os.path.basename(job["out"]))[0]
    job["seed"] += len(glob.glob(os.path.join("turned-down", glob.escape(name) + "-[0-9]*")))
if not jobs:
    sys.exit("Everything is painted")
card = "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
kind = torch.bfloat16
torch.set_num_threads(int(os.environ.get("THREADS", os.cpu_count() or 4)))

# The words and the picture are done one after the other, because the whole model does not fit in the memory at once.
words = Flux2KleinPipeline.from_pretrained(MODEL, transformer=None, vae=None, torch_dtype=kind).to(card)
for job in jobs:
    size = len(words.tokenizer(job["prompt"])["input_ids"])
    # The model puts some of its own around them, and what is too much is cut off at the end without a word.
    if size > 495:
        sys.exit(f"The words for {job['out']} are too long: {size} pieces, and 495 are read. Shorten them")
with torch.no_grad():
    asked = {job["prompt"]: words.encode_prompt(job["prompt"], device=card)[0].clone() for job in jobs}
del words
gc.collect()

brush = Flux2KleinPipeline.from_pretrained(MODEL, text_encoder=None, tokenizer=None, torch_dtype=kind).to(card)
for job in jobs:
    start = time.time()
    with torch.no_grad():
        painting = brush(
            prompt_embeds=asked[job["prompt"]],
            image=[Image.open(name).convert("RGB") for name in job["images"]],
            width=job["w"],
            height=job["h"],
            num_inference_steps=4,
            guidance_scale=1.0,
            generator=torch.Generator().manual_seed(job["seed"]),
        ).images[0]
    # Whoever is stopped in the middle leaves no half a picture behind.
    painting.save(job["out"] + ".part", "WEBP", quality=95, method=6)
    os.replace(job["out"] + ".part", job["out"])
    print(job["out"], round(time.time() - start), "s", flush=True)
    if os.path.exists("stop"):
        os.remove("stop")
        sys.exit("Stopped, as asked")
if os.path.exists("queue.txt"):
    names = open("queue.txt").read().split()
    os.remove("queue.txt")
    if names:
        # Anew from the beginning, because the words need the memory that the brush has now.
        os.execv(sys.executable, [sys.executable, SELF, MODEL, os.getcwd(), *names])
