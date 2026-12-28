# What has to happen before what

Drawn from the game by `tools/review.mjs`.

```mermaid
flowchart TD
  s0["in downs<br>met<br><i>up, or 4 more</i>"]
  s1["heard<br><i>talk, or 2 more</i>"]
  s2["item supper<br><i>mother</i>"]
  s8["note mutton<br>fed<br><i>supper on dragon</i>"]
  s9["item poem<br>puzzle verses<br>poem<br><i>pass, or 1 more</i>"]
  s10["in village<br>part: 2<br><i>talk, or 4 more</i>"]
  s12["item oats<br><i>nosebag</i>"]
  s13["niece<br><i>poem on stable</i>"]
  s14["bell<br><i>garland on rope, or 1 more</i>"]
  s15["hens: six<br><i>oats on hens</i>"]
  s16["hens: seven<br><i>helmet</i>"]
  s17["part: 3<br><i>helmet, or 2 more</i>"]
  s18["place<br><i>neck</i>"]
  s20["item lace<br><i>curtain</i>"]
  s21["item straw<br><i>straw</i>"]
  s22["item badger<br><i>talk</i>"]
  s23["item flannel<br><i>flannel</i>"]
  s25["heap: straw<br><i>straw on heap</i>"]
  s26["red<br><i>flannel on dragon</i>"]
  s27["item princess<br><i>lace with badger</i>"]
  s28["heap: ready<br><i>bracken on heap, or 1 more</i>"]
  s29["princess<br><i>princess on stone</i>"]
  s30["part: 4<br>round: 1<br><i>talk, or 1 more</i>"]
  s31["trouble<br><i>fight heap, or 2 more</i>"]
  s32["round: 2<br><i>poem on dragon in the cave, or 1 more</i>"]
  s33["item pie<br><i>basket</i>"]
  s34["round: 3<br><i>pie on captive</i>"]
  s35["part: 5<br><i>fight mother</i>"]
  s36(["part: 6<br>sleep: up<br>the end"])
  s0 --> s8
  s2 --> s8
  s1 --> s9
  s8 --> s9
  s9 --> s10
  s10 --> s12
  s10 --> s13
  s10 --> s14
  s12 --> s15
  s15 --> s16
  s13 --> s17
  s14 --> s17
  s16 --> s17
  s17 --> s18
  s17 --> s20
  s17 --> s21
  s17 --> s22
  s18 --> s23
  s21 --> s25
  s23 --> s26
  s20 --> s27
  s22 --> s27
  s25 --> s28
  s27 --> s29
  s26 --> s30
  s28 --> s30
  s29 --> s30
  s30 --> s31
  s31 --> s32
  s32 --> s33
  s33 --> s34
  s34 --> s35
  s35 --> s36
```
