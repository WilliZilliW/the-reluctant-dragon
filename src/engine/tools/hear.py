"""Listens to sounds and tells how well words describe them: `python hear.py <folder of the model>`.

Not called by hand: `tools/find-sound.mjs` and `tools/sound.mjs` do it, with `--hear`. The files and the words come in as JSON,
and a table with a number from -1 to 1 for every file and every word goes out.

The model is CLAP (laion/clap-htsat-unfused, Apache-2.0). It is free, needs no account and no graphics card, and listens to a
sound in less than a second. The model is 600 MB.

    pip install torch transformers
    hf download laion/clap-htsat-unfused --local-dir ears"""
import json
import os
import subprocess
import sys

import numpy as np
import torch
from transformers import ClapModel, ClapProcessor
from transformers.utils import logging

logging.set_verbosity_error()
logging.disable_progress_bar()
torch.set_num_threads(int(os.environ.get("THREADS", os.cpu_count() or 4)))
RATE = 48_000
# The model hears ten seconds at a time. Of what is longer it gets up to six pieces, from the beginning to the end.
PIECE, MOST = 10 * RATE, 6


def pieces(file):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", file, "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"],
        capture_output=True,
        check=True,
    ).stdout
    whole = np.frombuffer(raw, np.float32)
    if len(whole) <= PIECE:
        return [whole]
    count = min(MOST, int(np.ceil(len(whole) / PIECE)))
    return [whole[int(at) : int(at) + PIECE] for at in np.linspace(0, len(whole) - PIECE, count)]


def even(rows):
    rows = getattr(rows, "pooler_output", rows)
    return rows / rows.norm(dim=-1, keepdim=True)


asked = json.load(sys.stdin)
model = ClapModel.from_pretrained(sys.argv[1]).eval()
processor = ClapProcessor.from_pretrained(sys.argv[1])
with torch.no_grad():
    # The same thing said in two ways is understood more surely than in one.
    words = sum(
        even(
            model.get_text_features(
                **processor.tokenizer([how.format(one) for one in asked["words"]], return_tensors="pt", padding=True)
            )
        )
        for how in ("This is a sound of {}.", "{}")
    )
    heard = [
        even(
            model.get_audio_features(
                **processor.feature_extractor(pieces(file), sampling_rate=RATE, return_tensors="pt")
            )
        ).mean(dim=0, keepdim=True)
        for file in asked["files"]
    ]
table = even(torch.cat(heard)) @ even(words).T
json.dump([[round(float(x), 3) for x in row] for row in table], sys.stdout)
