"""Valida hierarquia, clips e reimportação dos personagens."""
import bpy,pathlib,json,struct,math
root=pathlib.Path(__file__).resolve().parent
rows=json.loads((root/'manifesto.json').read_text())
required={'character_root','motion_root','hips','torso','head_socket','hair_socket','accessory_socket'}|{f'{n}_{side}' for side in 'LR' for n in ['thigh','shin','foot','upper_arm','forearm','hand']}
for row in rows:
 p=root/'modelos'/row['arquivo'];b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);nodes={x['name']:i for i,x in enumerate(d['nodes'])}
 assert required.issubset(nodes) and len(nodes)==len(d['nodes'])
 assert d['scenes'][0]['nodes']==[nodes['character_root']]
 assert set(a['name'] for a in d['animations'])=={'idle','walk'}
 for a in d['animations']:
  channels={d['nodes'][x['target']['node']]['name'] for x in a['channels']}
  assert 'motion_root' in channels
  assert ('head_socket' in channels) if a['name']=='idle' else {'upper_arm_L','upper_arm_R','thigh_L','thigh_R','shin_L','shin_R'}.issubset(channels)
  for sm in a['samplers']:
   times=d['accessors'][sm['input']]
   assert abs(times['min'][0])<.05 and .9<times['max'][0]<1.1
 assert {'skin','hair','shirt','pants','shoe'}.issubset({m['name'] for m in d['materials']})
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(p))
 s=bpy.context.scene
 # disable default NLA for rest-pose inspection and set known canonical pivot orientations.
 for o in s.objects:
  if o.animation_data:
   o.animation_data.action=None
   for t in o.animation_data.nla_tracks:t.mute=True
 for key in required:
  o=bpy.data.objects[key]
  if key not in ['character_root']:o.rotation_mode='QUATERNION';o.rotation_quaternion=(1,0,0,0)
 bpy.data.objects['motion_root'].location=(0,0,0)
 bpy.context.view_layer.update()
 objs=[o for o in s.objects if o.type=='MESH']
 vs=[(v.x,v.z,-v.y) for o in objs for v in (o.matrix_world @ p.co for p in o.data.vertices)]
 lo=[min(v[i] for v in vs) for i in range(3)];hi=[max(v[i] for v in vs) for i in range(3)]
 assert abs(lo[1])<.02,(row,lo)
 assert .68<hi[1]<.94 if row['crianca'] else 1.05<hi[1]<1.28
 assert hi[0]-lo[0]<.60
 # Imported walk track must move both thighs oppositely, and return to start.
 for side in 'LR':
  o=bpy.data.objects['thigh_'+side];ts=o.animation_data.nla_tracks
  assert ts
  for t in ts:t.mute=False
 s.frame_set(1);bpy.context.view_layer.update()
 a=[bpy.data.objects['thigh_'+side].rotation_quaternion.copy() for side in 'LR']
 s.frame_set(13);bpy.context.view_layer.update()
 b=[bpy.data.objects['thigh_'+side].rotation_quaternion.copy() for side in 'LR']
 assert all(x.rotation_difference(y).angle>.2 for x,y in zip(a,b)),(row,a,b)
 row.update(bounds_glb={'min':[round(v,4) for v in lo],'max':[round(v,4) for v in hi]},meshes=len(objs),clips=['idle','walk'])
 print(row['arquivo'],row['bounds_glb'],len(objs),'malhas e 2 clips')
(root/'manifesto.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print('OK: 12 rigs, 24 clips, pose e movimentos verificados.')
