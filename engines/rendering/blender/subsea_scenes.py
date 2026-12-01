"""Blender 5.x Headless Cinematic Scene Renderer for Subsea Fiber-Optic Cables.

Renders 1080x1920 @ 30fps frames using EEVEE with:
- NASA Blue Marble textured Earth + orbiting satellite + Bezier subsea cable arcs
- Displaced PBR sandy ocean floor + underwater atmospheric depth + volumetric light
- Multi-layer cutaway cable with helical steel armor strands, copper tube, and 6 glass fibers + laser pulses

Usage (invoked via blender_runner.py):
  blender -b --python subsea_scenes.py -- '{"out_dir": "...", "assets_dir": "...", "start_frame": 0, "end_frame": 240, "lines": [...]}'
"""
import json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ['{}']
CFG = json.loads(argv[0])
OUT_DIR = Path(CFG.get('out_dir', 'frames'))
ASSETS = Path(CFG.get('assets_dir', 'assets')).resolve()
START_F = int(CFG.get('start_frame', 0))
END_F = int(CFG.get('end_frame', 240))
FRAMES = CFG.get('frames')
FPS = int(CFG.get('fps', 30))
LINES = CFG.get('lines', [])

OUT_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_render(scene):
    # Blender 5.x uses BLENDER_EEVEE_NEXT or BLENDER_EEVEE
    for eng in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
        try:
            scene.render.engine = eng
            break
        except Exception:
            continue
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 92
    if hasattr(scene, 'eevee'):
        scene.eevee.taa_render_samples = 24
        if hasattr(scene.eevee, 'use_gtao'):
            scene.eevee.use_gtao = True
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'


def set_world_hdri(scene, hdr_path: Path, strength=0.8, bg_color=(0.005, 0.012, 0.03, 1.0)):
    world = bpy.data.worlds.new('World')
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = strength
    if hdr_path.exists():
        env = nt.nodes.new('ShaderNodeTexEnvironment')
        env.image = bpy.data.images.load(str(hdr_path))
        nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = bg_color

    cam_bg = nt.nodes.new('ShaderNodeBackground')
    cam_bg.inputs['Color'].default_value = bg_color
    cam_bg.inputs['Strength'].default_value = 1.0

    lp = nt.nodes.new('ShaderNodeLightPath')
    mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mix.inputs['Fac'])
    nt.links.new(bg.outputs['Background'], mix.inputs[1])
    nt.links.new(cam_bg.outputs['Background'], mix.inputs[2])
    nt.links.new(mix.outputs['Shader'], out.inputs['Surface'])
    return cam_bg


def mk_pbr_mat(name, base_col=(0.5, 0.5, 0.5, 1), metallic=0.0, rough=0.4, emission=None, em_strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = base_col
    bsdf.inputs['Metallic'].default_value = metallic
    bsdf.inputs['Roughness'].default_value = rough
    if emission and 'Emission Color' in bsdf.inputs:
        bsdf.inputs['Emission Color'].default_value = emission
        bsdf.inputs['Emission Strength'].default_value = em_strength
    if alpha < 1.0:
        bsdf.inputs['Alpha'].default_value = alpha
    return m


def build_earth_collection():
    col = bpy.data.collections.new('EarthScene')
    bpy.context.scene.collection.children.link(col)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=1.0, location=(0, 0, 0))
    earth = bpy.context.active_object
    earth.name = 'Earth'
    bpy.ops.object.shade_smooth()
    col.objects.link(earth)
    bpy.context.scene.collection.objects.unlink(earth)

    mat = bpy.data.materials.new('EarthMat')
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = 0.55
    img_path = ASSETS / 'textures/earth/earth_albedo.jpg'
    if img_path.exists():
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(img_path))
        nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    earth.data.materials.append(mat)

    # Satellite
    sat_grp = bpy.data.objects.new('Satellite', None)
    col.objects.link(sat_grp)
    bpy.ops.mesh.primitive_cube_add(size=0.14, location=(0, 0, 0))
    body = bpy.context.active_object
    body.data.materials.append(mk_pbr_mat('GoldFoil', (0.85, 0.65, 0.2, 1), metallic=0.95, rough=0.25))
    body.parent = sat_grp
    col.objects.link(body); bpy.context.scene.collection.objects.unlink(body)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    panels = bpy.context.active_object
    panels.scale = (0.55, 0.015, 0.16)
    panels.data.materials.append(mk_pbr_mat('SolarPanel', (0.05, 0.18, 0.48, 1), metallic=0.6, rough=0.2))
    panels.parent = sat_grp
    col.objects.link(panels); bpy.context.scene.collection.objects.unlink(panels)

    # Subsea cable arcs hugging Earth
    arc_mat = mk_pbr_mat('ArcMat', (0.22, 0.74, 0.97, 1), emission=(0.22, 0.74, 0.97, 1), em_strength=3.5)
    for idx, rot in enumerate([(0.3, 0.5, 0.2), (-0.4, 1.2, 0.6), (0.8, -0.6, 0.1), (-0.2, 2.1, -0.5)]):
        bpy.ops.mesh.primitive_torus_add(major_radius=1.015, minor_radius=0.008, major_segments=64, minor_segments=8, rotation=rot)
        arc = bpy.context.active_object
        arc.parent = earth
        arc.data.materials.append(arc_mat)
        col.objects.link(arc); bpy.context.scene.collection.objects.unlink(arc)

    return col, earth, sat_grp, arc_mat


def build_seabed_collection():
    col = bpy.data.collections.new('SeabedScene')
    bpy.context.scene.collection.children.link(col)

    bpy.ops.mesh.primitive_grid_add(x_subdivisions=72, y_subdivisions=72, size=26.0, location=(0, 4.0, 0))
    sand = bpy.context.active_object
    sand.name = 'Seabed'
    bpy.ops.object.shade_smooth()
    for v in sand.data.vertices:
        v.co.z = 0.08 * math.sin(v.co.x * 1.4) * math.cos(v.co.y * 0.9) + 0.03 * math.sin(v.co.y * 3.5)
    col.objects.link(sand); bpy.context.scene.collection.objects.unlink(sand)

    mat = bpy.data.materials.new('SandPBR')
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    map_node = nt.nodes.new('ShaderNodeMapping')
    map_node.inputs['Scale'].default_value = (4.0, 4.0, 1.0)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['UV'], map_node.inputs['Vector'])

    for fn, inp, non_color in [('sand_diff.jpg', 'Base Color', False), ('sand_rough.jpg', 'Roughness', True)]:
        p = ASSETS / 'textures/seabed' / fn
        if p.exists():
            t = nt.nodes.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(str(p))
            if non_color:
                t.image.colorspace_settings.name = 'Non-Color'
            nt.links.new(map_node.outputs['Vector'], t.inputs['Vector'])
            nt.links.new(t.outputs['Color'], bsdf.inputs[inp])
    np_path = ASSETS / 'textures/seabed/sand_nor.jpg'
    if np_path.exists():
        tn = nt.nodes.new('ShaderNodeTexImage')
        tn.image = bpy.data.images.load(str(np_path))
        tn.image.colorspace_settings.name = 'Non-Color'
        nrm = nt.nodes.new('ShaderNodeNormalMap')
        nrm.inputs['Strength'].default_value = 0.85
        nt.links.new(map_node.outputs['Vector'], tn.inputs['Vector'])
        nt.links.new(tn.outputs['Color'], nrm.inputs['Color'])
        nt.links.new(nrm.outputs['Normal'], bsdf.inputs['Normal'])
    sand.data.materials.append(mat)

    # Cable on seabed
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.055, depth=12.0, location=(0, 0, 0.06), rotation=(math.pi / 2, 0, 0))
    sc = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    sc.data.materials.append(mk_pbr_mat('SeabedCable', (0.06, 0.08, 0.12, 1), rough=0.45))
    col.objects.link(sc); bpy.context.scene.collection.objects.unlink(sc)

    # Fault ring
    bpy.ops.mesh.primitive_torus_add(major_radius=0.18, minor_radius=0.02, location=(0, 0.3, 0.08))
    fault = bpy.context.active_object
    fault.data.materials.append(mk_pbr_mat('FaultRed', (0.95, 0.2, 0.2, 1), emission=(0.95, 0.18, 0.18, 1), em_strength=4.0))
    col.objects.link(fault); bpy.context.scene.collection.objects.unlink(fault)

    # Underwater volumetric depth mist
    bpy.ops.mesh.primitive_cube_add(size=24.0, location=(0, 4.0, 3.0))
    vol = bpy.context.active_object
    vol.name = 'OceanVolume'
    vmat = bpy.data.materials.new('OceanVolMat')
    vmat.use_nodes = True
    vnt = vmat.node_tree
    vnt.nodes.clear()
    vout = vnt.nodes.new('ShaderNodeOutputMaterial')
    pvol = vnt.nodes.new('ShaderNodeVolumePrincipled')
    pvol.inputs['Color'].default_value = (0.04, 0.25, 0.42, 1.0)
    pvol.inputs['Density'].default_value = 0.085
    pvol.inputs['Anisotropy'].default_value = 0.35
    vnt.links.new(pvol.outputs['Volume'], vout.inputs['Volume'])
    vol.data.materials.append(vmat)
    col.objects.link(vol); bpy.context.scene.collection.objects.unlink(vol)

    return col, fault


def build_cutaway_collection():
    col = bpy.data.collections.new('CutawayScene')
    bpy.context.scene.collection.children.link(col)

    def add_cyl(name, r, depth, x, mat):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=depth, location=(x, 0, 0), rotation=(0, math.pi / 2, 0))
        o = bpy.context.active_object
        o.name = name
        bpy.ops.object.shade_smooth()
        o.data.materials.append(mat)
        col.objects.link(o); bpy.context.scene.collection.objects.unlink(o)
        return o

    add_cyl('Jacket', 0.28, 1.2, -0.85, mk_pbr_mat('PolyJacket', (0.05, 0.06, 0.08, 1), rough=0.42))
    add_cyl('Copper', 0.16, 1.2, -0.20, mk_pbr_mat('CopperTube', (0.82, 0.42, 0.18, 1), metallic=0.95, rough=0.22))
    add_cyl('Buffer', 0.11, 1.1, 0.10, mk_pbr_mat('Buffer', (0.12, 0.16, 0.24, 1), rough=0.35))

    # Helical steel armor wires (14 individual strands!)
    steel_mat = mk_pbr_mat('SteelWire', (0.72, 0.76, 0.82, 1), metallic=0.95, rough=0.22)
    for k in range(14):
        ang = (k / 14.0) * math.tau
        curve_data = bpy.data.curves.new(f'Wire_{k}', type='CURVE')
        curve_data.dimensions = '3D'
        curve_data.bevel_depth = 0.022
        curve_data.bevel_resolution = 4
        sp = curve_data.splines.new('POLY')
        pts = 24
        sp.points.add(pts - 1)
        for i in range(pts):
            u = i / (pts - 1)
            x = -0.85 + u * 1.00
            a = ang + u * 2.2
            sp.points[i].co = (x, math.cos(a) * 0.21, math.sin(a) * 0.21, 1.0)
        obj = bpy.data.objects.new(f'SteelWire_{k}', curve_data)
        obj.data.materials.append(steel_mat)
        col.objects.link(obj)

    # 6 individual glass optical fibers + animated laser pulses
    glass_mat = mk_pbr_mat('GlassFiber', (0.22, 0.78, 0.98, 1), rough=0.05, emission=(0.15, 0.65, 0.95, 1), em_strength=1.8)
    pulse_mat = mk_pbr_mat('LaserPulse', (0.95, 0.99, 1.0, 1), emission=(0.45, 0.9, 1.0, 1), em_strength=10.0)
    pulses = []
    for k in range(6):
        ang = (k / 6.0) * math.tau
        ry, rz = math.cos(ang) * 0.055, math.sin(ang) * 0.055
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.016, depth=1.6, location=(0.40, ry, rz), rotation=(0, math.pi / 2, 0))
        f = bpy.context.active_object
        f.data.materials.append(glass_mat)
        col.objects.link(f); bpy.context.scene.collection.objects.unlink(f)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.024, location=(0.0, ry, rz))
        p = bpy.context.active_object
        p.scale = (2.2, 1.0, 1.0)
        p.data.materials.append(pulse_mat)
        col.objects.link(p); bpy.context.scene.collection.objects.unlink(p)
        pulses.append((p, ry, rz, k * 0.17))

    return col, pulses


def main():
    clear_scene()
    scene = bpy.context.scene
    setup_render(scene)
    cam_bg = set_world_hdri(scene, ASSETS / 'hdri/studio_small_09_1k.hdr', strength=0.65)

    bpy.ops.object.light_add(type='AREA', location=(3.0, -3.5, 4.0))
    key = bpy.context.active_object
    key.data.energy = 320.0
    key.data.size = 2.5

    bpy.ops.object.camera_add(location=(0, -3.5, 0.4))
    cam = bpy.context.active_object
    cam.data.lens = 42
    scene.camera = cam

    c_earth, earth, sat, arc_mat = build_earth_collection()
    c_sea, fault = build_seabed_collection()
    c_cut, pulses = build_cutaway_collection()

    # Helper to look at target
    def look_at(pos):
        d = Vector(pos) - cam.location
        cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()

    # Line start times (fallback if not provided)
    t_s = [ln.get('start', i * 4.5) for i, ln in enumerate(LINES)] if (isinstance(LINES, list) and LINES and isinstance(LINES[0], dict)) else [0.40, 4.27, 9.47, 14.31, 19.47, 22.97, 27.58, 33.12]

    for f in (FRAMES if FRAMES is not None else range(START_F, END_F)):
        t = f / FPS
        scene.frame_set(f)

        # Determine active scene by narration time
        if t < t_s[1]:  # S01: Earth + satellite
            cam_bg.inputs['Color'].default_value = (0.004, 0.010, 0.025, 1.0)
            c_earth.hide_render = False; c_sea.hide_render = True; c_cut.hide_render = True
            u = t / max(0.1, t_s[1])
            earth.rotation_euler = (0.2, 0.0, 1.2 + t * 0.18)
            sat.location = (math.cos(t * 0.8) * 1.45, math.sin(t * 0.8) * 1.45, 0.32)
            cam.location = (0.15 - u * 0.4, -3.55 + u * 0.45, 0.25)
            look_at((0, 0, 0))
        elif t < t_s[2]:  # S02: Seabed cable
            cam_bg.inputs['Color'].default_value = (0.015, 0.11, 0.20, 1.0)
            c_earth.hide_render = True; c_sea.hide_render = False; c_cut.hide_render = True
            fault.hide_render = True
            u = (t - t_s[1]) / max(0.1, t_s[2] - t_s[1])
            cam.location = (0.45 - u * 0.65, -2.4 + u * 1.1, 0.55 - u * 0.15)
            look_at((0, 0.5, 0.06))
        elif t < t_s[4]:  # S03-S04: Multi-layer cable cutaway overview (all 5 layers visible)
            cam_bg.inputs['Color'].default_value = (0.012, 0.022, 0.042, 1.0)
            c_earth.hide_render = True; c_sea.hide_render = True; c_cut.hide_render = False
            u = (t - t_s[2]) / max(0.1, t_s[4] - t_s[2])
            cam.location = (0.10 + u * 0.30, -2.55, 0.42 - u * 0.08)
            look_at((0.20, 0, 0))
            for p, ry, rz, off in pulses:
                pu = (t * 0.95 + off) % 1.0
                p.location = (-0.20 + pu * 1.40, ry, rz)
        elif t < t_s[6]:  # S05-S06: Macro zoom onto 6 glass optical fibers + laser pulses
            cam_bg.inputs['Color'].default_value = (0.012, 0.022, 0.042, 1.0)
            c_earth.hide_render = True; c_sea.hide_render = True; c_cut.hide_render = False
            u = (t - t_s[4]) / max(0.1, t_s[6] - t_s[4])
            cam.location = (0.40 + u * 0.35, -1.38 + u * 0.12, 0.22)
            look_at((0.68 + u * 0.15, 0, 0))
            for p, ry, rz, off in pulses:
                pu = (t * 1.15 + off) % 1.0
                p.location = (-0.15 + pu * 1.35, ry, rz)
        elif t < t_s[7]:  # S07: Fault on seabed
            cam_bg.inputs['Color'].default_value = (0.015, 0.11, 0.20, 1.0)
            c_earth.hide_render = True; c_sea.hide_render = False; c_cut.hide_render = True
            fault.hide_render = False
            u = (t - t_s[6]) / max(0.1, t_s[7] - t_s[6])
            cam.location = (-0.4 + u * 0.6, -1.5 + u * 0.4, 0.65 - u * 0.15)
            look_at((0, 0.3, 0.08))
        else:  # S08: Global rerouting (green arcs)
            cam_bg.inputs['Color'].default_value = (0.004, 0.010, 0.025, 1.0)
            c_earth.hide_render = False; c_sea.hide_render = True; c_cut.hide_render = True
            arc_mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.06, 0.72, 0.5, 1)
            arc_mat.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (0.06, 0.72, 0.5, 1)
            u = (t - t_s[7]) / max(0.1, 6.0)
            earth.rotation_euler = (0.2, 0.0, 2.5 + t * 0.22)
            sat.location = (math.cos(t * 0.8) * 1.45, math.sin(t * 0.8) * 1.45, 0.32)
            cam.location = (-0.3 + u * 0.5, -3.1 - u * 0.35, 0.3)
            look_at((0, 0, 0))

        scene.render.filepath = str(OUT_DIR / f'f_{f:04d}.jpg')
        bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    main()
