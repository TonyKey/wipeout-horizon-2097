import bpy
import math
import os
from mathutils import Vector

OUT_DIR = "/tmp/h97_renders/wormhole-breach"
EXPORT_DIR = "/Users/anthonykey/Local Projects/Bra2nd/PROJECTS/07_WIPEOUT-HORIZON2026/assets/blender-exports"
os.makedirs(OUT_DIR, exist_ok=True)


def make_emissive_mat(name, color, strength=10.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.2
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def make_metal_mat(name, color, metallic=0.88, roughness=0.42):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def main():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(EXPORT_DIR, "aegis-01.blend"))
    scene = bpy.context.scene

    engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for candidate in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        if candidate in engines:
            try:
                scene.render.engine = candidate
                break
            except TypeError:
                continue

    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 16
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 120
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = os.path.join(OUT_DIR, "frame_")

    # World color transition: Realspace deep navy -> Wormhole flash -> Doom crimson abyss
    if scene.world is None:
        scene.world = bpy.data.worlds.new("BreachWorld")
    scene.world.use_nodes = True
    bg = next((n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs["Strength"].default_value = 0.85
        for f, col in [
            (1, (0.008, 0.016, 0.036, 1.0)),
            (50, (0.012, 0.020, 0.045, 1.0)),
            (58, (0.65, 0.14, 0.04, 1.0)),
            (66, (0.07, 0.005, 0.005, 1.0)),
            (120, (0.055, 0.004, 0.004, 1.0)),
        ]:
            bg.inputs["Color"].default_value = col
            bg.inputs["Color"].keyframe_insert(data_path="default_value", frame=f)

    mat_cyan = make_emissive_mat("Mat_CyanTunnel", (0.0, 0.92, 1.0), 11.0)
    mat_acid = make_emissive_mat("Mat_AcidTunnel", (0.88, 1.0, 0.02), 11.0)
    mat_brass = make_metal_mat("Mat_WormholeBrass", (0.48, 0.32, 0.16), 0.92, 0.34)
    mat_iron = make_metal_mat("Mat_GothicIron", (0.12, 0.08, 0.08), 0.86, 0.48)
    mat_vortex = make_emissive_mat("Mat_WormholeVortex", (1.0, 0.22, 0.02), 18.0)
    mat_crimson = make_emissive_mat("Mat_HellCrimson", (0.95, 0.03, 0.08), 14.0)

    # Zone 1: Realspace Cyan/Acid Tunnel Rings (y = -8 .. +15)
    for i in range(8):
        y_pos = -8.0 + i * 3.3
        bpy.ops.mesh.primitive_torus_add(
            major_radius=3.8,
            minor_radius=0.055,
            major_segments=8,
            minor_segments=8,
            location=(0.0, y_pos, 0.1),
            rotation=(math.radians(90), 0.0, math.radians(22.5)),
        )
        r = bpy.context.active_object
        r.data.materials.append(mat_acid if i % 3 == 0 else mat_cyan)

    # Wormhole Gate at y = +18.0 (3 counter-rotating Event Horizon rings + swirling core ring)
    gate_specs = [(5.2, 0.22, mat_brass, 1), (4.3, 0.16, mat_iron, -1), (3.5, 0.09, mat_vortex, 2)]
    for rad, minor, mat, dir_mult in gate_specs:
        bpy.ops.mesh.primitive_torus_add(
            major_radius=rad,
            minor_radius=minor,
            major_segments=48,
            minor_segments=12,
            location=(0.0, 18.0, 0.2),
            rotation=(math.radians(90), 0.0, 0.0),
        )
        gr = bpy.context.active_object
        gr.data.materials.append(mat)
        gr.keyframe_insert(data_path="rotation_euler", frame=1)
        gr.rotation_euler = (math.radians(90), math.radians(360 * dir_mult), 0.0)
        gr.keyframe_insert(data_path="rotation_euler", frame=120)

    # Zone 2: Hellscape Gothic Cathedral Viaduct (y = +23 .. +68)
    for i in range(9):
        y_pos = 23.0 + i * 5.5
        for sx in (-4.4, 4.4):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, y_pos, 0.8))
            col = bpy.context.active_object
            col.scale = (0.75, 0.75, 10.0)
            col.data.materials.append(mat_iron)
        # Overhead Gothic arch
        bpy.ops.mesh.primitive_torus_add(
            major_radius=4.8,
            minor_radius=0.22,
            major_segments=6,
            minor_segments=8,
            location=(0.0, y_pos, 4.0),
            rotation=(math.radians(90), 0.0, math.radians(30)),
        )
        arch = bpy.context.active_object
        arch.data.materials.append(mat_iron)
        # Molten floor warning rails
        for sx in (-2.1, 2.1):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, y_pos, -1.6))
            rail = bpy.context.active_object
            rail.scale = (0.14, 4.8, 0.08)
            rail.data.materials.append(mat_vortex if i % 2 == 0 else mat_crimson)

    # Distant Hellfire Light at end of Hellscape corridor
    hell_ldata = bpy.data.lights.new("HellCoreLight", type="POINT")
    hell_ldata.energy = 8000
    hell_ldata.color = (1.0, 0.20, 0.03)
    hell_lobj = bpy.data.objects.new("HellCoreLight", hell_ldata)
    hell_lobj.location = (0.0, 42.0, 2.5)
    scene.collection.objects.link(hell_lobj)

    # Animate Ship & Chase Camera flying straight down +Y from Realspace -> Gate -> Hellscape!
    ship = bpy.data.objects.get("AEGIS_01_ROOT")
    ring = bpy.data.objects.get("GravityRing")
    cam = scene.camera
    cam.data.lens = 32

    # Keyframe ship position & aggressive banking through the wormhole
    ship_keys = [
        (1, (0.0, -4.0, 0.1), (0.0, math.radians(-4), 0.0)),
        (50, (0.0, 15.0, 0.1), (0.0, math.radians(12), 0.0)),
        (58, (0.0, 18.0, 0.15), (math.radians(2), math.radians(-16), 0.0)),
        (72, (0.0, 24.5, 0.1), (0.0, math.radians(10), 0.0)),
        (120, (0.0, 46.0, 0.1), (0.0, math.radians(-6), 0.0)),
    ]
    for f, loc, rot in ship_keys:
        ship.location = loc
        ship.rotation_euler = rot
        ship.keyframe_insert(data_path="location", frame=f)
        ship.keyframe_insert(data_path="rotation_euler", frame=f)

    if ring:
        ring.rotation_euler = (0.0, 0.0, 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=1)
        ring.rotation_euler = (0.0, math.radians(1440), 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=120)

    # Camera chases closely behind ship and tilts slightly on breach
    target = bpy.data.objects.new("ChaseTarget", None)
    scene.collection.objects.link(target)
    con = cam.constraints.new(type="TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"

    cam_keys = [
        (1, (1.6, -9.2, 1.3), (0.0, 0.0, 0.15)),
        (50, (0.8, 10.0, 1.1), (0.0, 18.0, 0.2)),
        (58, (-0.5, 13.5, 0.9), (0.0, 21.0, 0.2)),
        (75, (-1.4, 20.5, 1.4), (0.0, 28.0, 0.2)),
        (120, (1.2, 40.5, 1.4), (0.0, 50.0, 0.2)),
    ]
    for f, cloc, tloc in cam_keys:
        cam.location = cloc
        target.location = tloc
        cam.keyframe_insert(data_path="location", frame=f)
        target.keyframe_insert(data_path="location", frame=f)

    # Keep ship illuminated during chase by parenting KeyLight & FillLight to ship
    for obj in bpy.data.objects:
        if obj.type == "LIGHT" and obj.name in ("KeyLight", "FillLight", "RimLight"):
            rel_loc = obj.location - Vector((0, 0, 0))
            obj.parent = ship
            obj.location = rel_loc
            if obj.name == "KeyLight":
                obj.data.color = (1.0, 0.98, 0.95)
                obj.data.keyframe_insert(data_path="color", frame=52)
                obj.data.color = (1.0, 0.36, 0.08)
                obj.data.keyframe_insert(data_path="color", frame=64)

    bpy.ops.render.render(animation=True)
    print("Finished rendering wormhole-breach")


if __name__ == "__main__":
    main()
