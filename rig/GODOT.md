# Godot 4 integration

Use a Node2D at the actor's foot contact. Import rig/master.json and the selected character rig.json. Keep logical units through the hierarchy. Scale the actor once for the game's camera.

1. Create a Node2D for every master bone, in JSON order. The root sits at (0,0). Each child position is the character's absolute joint minus its parent's absolute joint. For a frame matching the preview, place the actor at (104,190).
2. Attach one Sprite2D per active layer to its specified bone. Load the character's parts PNG. Set centered to false, scale to (0.25,0.25), offset to -4 times the local anchor, position to zero and rotation_degrees to the part rotation. The negative texture offset puts the pivot at the joint. Set z_as_relative to false and assign z_index by global draw order with gaps for expression sublayers.
3. Group face sprites by expression. Show one group at a time. Swap a head and its groups together. Reuse recipient bones. Swap the weapon texture, dimensions and grip anchor together while retaining recipient tilt. Hide missing equipment.
4. Animate bone rotation_degrees with AnimationPlayer. The viewer uses amplitude × sin(2π × time / seconds) for each listed bone. These are motion examples. Keyframe contact and recovery for production attacks. Mirror the entire actor for leftward travel.
5. Compare a still frame at 4× with assembled.png before scripting gameplay. Use a separate collider anchored to ground. Exclude helmets and weapons from its size. Keep tools, native files and the embedded viewer outside the runtime export.

This kit contains portable data and a mapping guide. No Godot project or engine-specific animation resources are included.

For rigs with hand_grip, switch the hand_right slot to the identical hand texture with the centred anchor when armed. Parent it to grip with the weapon's rest rotation plus the fist offset. Both sprites use independent texture anchors. Restore the wrist_right sprite when unarmed. Legacy characters without this alternate keep their original hand.

Use the version 5 master order. Draw the weapon, far fist, far sleeve and far shoulder guard in that order before the torso and head. Apply master.hand_scale to all fists about the texture centre, rounding dimensions to even texture pixels. Keep this depth throughout animation. Use the same right-hand texture for both states. Never rescale it independently.

Apply the active state exclusions from rig/master.json before choosing the hand. For expanded exports align using exports.json ground coordinates. Preserve logical scale for long weapons.
