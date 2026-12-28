# Cosmetics v446: the four dice as real 3D dice (after the player's concept sheet)

- `dd_<set>.glb`: one die per set, built in Blender by `tools/cos446/build_dice.py` (edge .9 = DIE_S).
  Mesh `core` = six face panels with materials `F0..F5` (box order +x,-x,+y,-y,+z,-z); the game puts the face textures on them.
  Every other mesh is a solid part of the die (frames, corner caps, rivets, ice skeleton, pipes, grilles, bolts, key frets, marble corners).
- `d_<set>_<value>.jpg` / `_n.jpg`: face panels made by `tools/cos446/make_panels.py` (bullets straight and centred; value 1 = one bullet at 45°).
- `th_d_*.png`: shop card pictures of the dice (`tools/cos446/thumbs.cjs`). Base pictures stay in `img/cos445/`.
