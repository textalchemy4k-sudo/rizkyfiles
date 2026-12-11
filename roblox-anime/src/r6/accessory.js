// Roblox-style accessory system for the R6 rig.
// Like Roblox Studio: each body part has named Attachments; an Accessory is a mesh ("Handle") with its own attachment
// of the same name, and is welded so the two attachments meet. Offsets/rotations/scales are per accessory.
// Positions are in studs, relative to the bone the attachment lives on (see BONES in model.js).
import * as THREE from 'three';

// R6 attachment points (bone, position relative to it). Head attachments live on the HeadGroup (the Head part),
// relative to the head centre, so they follow the head's size like in Roblox.
export const ATTACHMENTS = {
  HairAttachment:          ['HeadGroup', [0, 0.6, 0]],     // top of the head
  HatAttachment:           ['HeadGroup', [0, 0.6, 0]],
  FaceFrontAttachment:     ['HeadGroup', [0, 0, 0.6]],
  FaceCenterAttachment:    ['HeadGroup', [0, 0, 0]],
  NeckAttachment:          ['Chest', [0, 1.0, 0]],
  BodyFrontAttachment:     ['Chest', [0, 0, 0.5]],
  BodyBackAttachment:      ['Chest', [0, 0, -0.5]],
  LeftCollarAttachment:    ['Chest', [0.5, 1.0, 0]],
  RightCollarAttachment:   ['Chest', [-0.5, 1.0, 0]],
  WaistFrontAttachment:    ['Torso', [0, 0, 0.5]],
  WaistBackAttachment:     ['Torso', [0, 0, -0.5]],
  WaistCenterAttachment:   ['Torso', [0, 0, 0]],
  LeftShoulderAttachment:  ['LeftShoulder', [0, 0.5, 0]],
  RightShoulderAttachment: ['RightShoulder', [0, 0.5, 0]],
  LeftGripAttachment:      ['LeftHand', [0, 0, 0]],
  RightGripAttachment:     ['RightHand', [0, 0, 0]],
  LeftFootAttachment:      ['LeftFoot', [0, -0.25, 0]],
  RightFootAttachment:     ['RightFoot', [0, -0.25, 0]],
};

// Accessory: { name, attachment, build(look) -> Object3D whose origin is the accessory's own attachment point,
//              offset [x,y,z], rotation [x,y,z] (radians), scale (number or [x,y,z]) }
export function attachAccessory(rig, acc) {
  const [boneName, p] = ATTACHMENTS[acc.attachment];
  const att = new THREE.Object3D(); att.name = acc.attachment + ':' + acc.name; att.position.set(...p);
  (boneName === 'HeadGroup' ? rig.headGroup : rig.bones[boneName]).add(att);
  const handle = acc.build(rig.look); handle.name = acc.name;
  if (acc.offset) handle.position.set(...acc.offset);
  if (acc.rotation) handle.rotation.set(...acc.rotation);
  if (acc.scale) Array.isArray(acc.scale) ? handle.scale.set(...acc.scale) : handle.scale.setScalar(acc.scale);
  handle.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  att.add(handle); (rig.accessories ||= {})[acc.name] = handle; return handle;
}
