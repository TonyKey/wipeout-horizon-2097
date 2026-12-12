import bpy
import math
import os
from mathutils import Vector

OUT_ROOT = "/tmp/h97_renders"
EXPORT_DIR = "/Users/anthonykey/Local Projects/Bra2nd/PROJECTS/07_WIPEOUT-HORIZON2026/assets/blender-exports"


def setup_render(shot_name, samples=16):
    scene = bpy.context.scene
    # Safely assign EEVEE engine without hardcoding fragile enum assumptions
    engines = [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for candidate in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE", "CYCLES"):
        if candidate in engines:
            try:
                scene.render.engine = candidate
                break
            except TypeError:
                continue

    if hasattr(scene, "eevee"):
        if hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = samples
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = 72

    formats = [i.identifier for i in bpy.types.ImageFormatSettings.bl_rna.properties["file_format"].enum_items]
    if "PNG" in formats:
        scene.render.image_settings.file_format = "PNG"

    shot_dir = os.path.join(OUT_ROOT, shot_name)
    os.makedirs(shot_dir, exist_ok=True)
    scene.render.filepath = os.path.join(shot_dir, "frame_")
    return scene


def make_emissive_mat(name, color, strength=8.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.2
    if "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
        bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def make_metal_mat(name, color, metallic=0.85, roughness=0.45):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


def set_world_color(scene, color, strength=0.6):
    if scene.world is None:
        scene.world = bpy.data.worlds.new("ShotWorld")
    scene.world.use_nodes = True
    bg = next((n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND"), None)
    if bg:
        bg.inputs["Color"].default_value = (*color, 1.0)
        bg.inputs["Strength"].default_value = strength


def add_cam_track(scene, cam_obj, target_loc=(0.0, 0.0, 0.0)):
    target = bpy.data.objects.new("CamTarget", None)
    target.location = target_loc
    scene.collection.objects.link(target)
    con = cam_obj.constraints.new(type="TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    return target


def render_aegis_flyby():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(EXPORT_DIR, "aegis-01.blend"))
    scene = setup_render("aegis-flyby", samples=16)
    set_world_color(scene, (0.008, 0.015, 0.03), 0.7)

    mat_cyan = make_emissive_mat("Tunnel_Cyan", (0.0, 0.92, 1.0), 10.0)
    mat_acid = make_emissive_mat("Tunnel_Acid", (0.88, 1.0, 0.02), 10.0)

    tunnel_grp = bpy.data.objects.new("TunnelRings", None)
    scene.collection.objects.link(tunnel_grp)

    for i in range(14):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=3.5,
            minor_radius=0.055,
            major_segments=8,
            minor_segments=8,
            location=(0.0, -18.0 + i * 3.8, 0.1),
            rotation=(math.radians(90), 0.0, math.radians(22.5)),
        )
        r = bpy.context.active_object
        r.data.materials.append(mat_acid if i % 3 == 0 else mat_cyan)
        r.parent = tunnel_grp

    # Animate tunnel rushing backward (-Y)
    tunnel_grp.location = (0.0, 0.0, 0.0)
    tunnel_grp.keyframe_insert(data_path="location", frame=1)
    tunnel_grp.location = (0.0, -19.0, 0.0)
    tunnel_grp.keyframe_insert(data_path="location", frame=72)

    ship = bpy.data.objects.get("AEGIS_01_ROOT")
    ring = bpy.data.objects.get("GravityRing")
    if ship:
        ship.rotation_euler = (0.0, math.radians(-8), 0.0)
        ship.location = (0.0, 0.0, 0.0)
        ship.keyframe_insert(data_path="rotation_euler", frame=1)
        ship.keyframe_insert(data_path="location", frame=1)
        ship.rotation_euler = (math.radians(2), math.radians(10), 0.0)
        ship.location = (0.0, 0.0, 0.18)
        ship.keyframe_insert(data_path="rotation_euler", frame=36)
        ship.keyframe_insert(data_path="location", frame=36)
        ship.rotation_euler = (0.0, math.radians(-4), 0.0)
        ship.location = (0.0, 0.0, 0.04)
        ship.keyframe_insert(data_path="rotation_euler", frame=72)
        ship.keyframe_insert(data_path="location", frame=72)

    if ring:
        ring.rotation_euler = (0.0, 0.0, 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=1)
        ring.rotation_euler = (0.0, math.radians(720), 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=72)

    cam = scene.camera
    cam.data.lens = 35
    add_cam_track(scene, cam, (0.0, 0.1, 0.1))

    cam_keys = [
        (1, (3.2, 4.4, 0.8)),
        (24, (3.9, 1.0, 1.4)),
        (48, (1.8, -3.4, 1.3)),
        (72, (-2.6, -4.1, 1.0)),
    ]
    for f, loc in cam_keys:
        cam.location = loc
        cam.keyframe_insert(data_path="location", frame=f)

    bpy.ops.render.render(animation=True)
    print("Finished rendering aegis-flyby")


def render_vulcan_hellspace():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(EXPORT_DIR, "vulcan-ix.blend"))
    scene = setup_render("vulcan-hellspace", samples=16)
    set_world_color(scene, (0.045, 0.005, 0.004), 0.9)

    mat_gothic = make_metal_mat("Gothic_Iron", (0.12, 0.08, 0.07), metallic=0.88, roughness=0.45)
    mat_hell_glow = make_emissive_mat("Hell_Molten", (1.0, 0.24, 0.02), 14.0)
    mat_crimson_glow = make_emissive_mat("Hell_Crimson", (0.95, 0.02, 0.08), 10.0)

    # Shift studio lights to dramatic chiaroscuro crimson/molten amber
    for obj in bpy.data.objects:
        if obj.type == "LIGHT":
            if obj.name == "KeyLight":
                obj.data.color = (1.0, 0.42, 0.15)
                obj.data.energy = 1400
            elif obj.name == "FillLight":
                obj.data.color = (0.85, 0.05, 0.08)
                obj.data.energy = 650
            else:
                obj.data.color = (1.0, 0.20, 0.02)
                obj.data.energy = 1100

    # Add Gothic Cathedral Arches + Giant Event Horizon Gravity Rings
    arch_grp = bpy.data.objects.new("HellArches", None)
    scene.collection.objects.link(arch_grp)
    for i in range(6):
        y_pos = -10.0 + i * 6.0
        for sx in (-4.4, 4.4):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, y_pos, 1.0))
            col = bpy.context.active_object
            col.scale = (0.65, 0.65, 9.0)
            col.data.materials.append(mat_gothic)
            col.parent = arch_grp
        bpy.ops.mesh.primitive_torus_add(
            major_radius=4.8,
            minor_radius=0.22,
            major_segments=6,
            minor_segments=8,
            location=(0.0, y_pos, 3.8),
            rotation=(math.radians(90), 0.0, math.radians(30)),
        )
        arch = bpy.context.active_object
        arch.data.materials.append(mat_gothic)
        arch.parent = arch_grp

    arch_grp.location = (0.0, 0.0, 0.0)
    arch_grp.keyframe_insert(data_path="location", frame=1)
    arch_grp.location = (0.0, -14.0, 0.0)
    arch_grp.keyframe_insert(data_path="location", frame=72)

    # Giant Event Horizon Portal Rings behind ship
    portal_rings = []
    for idx, (rad, mat_p) in enumerate([(5.6, mat_hell_glow), (4.6, mat_crimson_glow)]):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=rad,
            minor_radius=0.14,
            major_segments=48,
            minor_segments=12,
            location=(0.0, 9.5, 0.6),
            rotation=(math.radians(90), 0.0, 0.0),
        )
        pr = bpy.context.active_object
        pr.data.materials.append(mat_p)
        portal_rings.append((pr, 1 if idx == 0 else -1))

    for pr, d in portal_rings:
        pr.rotation_euler = (math.radians(90), 0.0, 0.0)
        pr.keyframe_insert(data_path="rotation_euler", frame=1)
        pr.rotation_euler = (math.radians(90), math.radians(360 * d), math.radians(45 * d))
        pr.keyframe_insert(data_path="rotation_euler", frame=72)

    ship = bpy.data.objects.get("VULCAN_IX_ROOT")
    ring = bpy.data.objects.get("GravityRing")
    if ship:
        ship.rotation_euler = (0.0, math.radians(8), 0.0)
        ship.keyframe_insert(data_path="rotation_euler", frame=1)
        ship.rotation_euler = (math.radians(-3), math.radians(-11), 0.0)
        ship.keyframe_insert(data_path="rotation_euler", frame=40)
        ship.rotation_euler = (0.0, math.radians(5), 0.0)
        ship.keyframe_insert(data_path="rotation_euler", frame=72)

    if ring:
        ring.rotation_euler = (0.0, 0.0, 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=1)
        ring.rotation_euler = (0.0, math.radians(1080), 0.0)
        ring.keyframe_insert(data_path="rotation_euler", frame=72)

    cam = scene.camera
    cam.data.lens = 34
    add_cam_track(scene, cam, (0.25, 0.0, 0.2))
    for f, loc in [
        (1, (-3.6, 4.4, 0.7)),
        (32, (2.6, 4.8, 1.7)),
        (72, (4.0, -3.2, 1.3)),
    ]:
        cam.location = loc
        cam.keyframe_insert(data_path="location", frame=f)

    bpy.ops.render.render(animation=True)
    print("Finished rendering vulcan-hellspace")


def render_visor_cartridge_snap():
    bpy.ops.wm.open_mainfile(filepath=os.path.join(EXPORT_DIR, "psyg-v1-optic.blend"))
    scene = setup_render("visor-cartridge-snap", samples=16)
    set_world_color(scene, (0.014, 0.016, 0.022), 0.8)

    cart = bpy.data.objects.get("CartridgeAssembly")
    if cart:
        # Hover open -> snap flush -> hold seated
        cart.location = (1.46, 0.04, -0.02)
        cart.keyframe_insert(data_path="location", frame=1)
        cart.location = (1.46, 0.04, -0.02)
        cart.keyframe_insert(data_path="location", frame=18)
        cart.location = (1.03, 0.04, -0.02)
        cart.keyframe_insert(data_path="location", frame=44)
        cart.location = (1.03, 0.04, -0.02)
        cart.keyframe_insert(data_path="location", frame=72)

    led_mat = bpy.data.materials.get("Mat_StatusLED")
    if led_mat:
        bsdf = next(n for n in led_mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (0.0, 0.94, 1.0, 1.0)
            bsdf.inputs["Emission Strength"].default_value = 3.0
            bsdf.inputs["Emission Color"].keyframe_insert(data_path="default_value", frame=42)
            bsdf.inputs["Emission Strength"].keyframe_insert(data_path="default_value", frame=42)

            bsdf.inputs["Emission Color"].default_value = (0.91, 1.0, 0.0, 1.0)
            bsdf.inputs["Emission Strength"].default_value = 18.0
            bsdf.inputs["Emission Color"].keyframe_insert(data_path="default_value", frame=47)
            bsdf.inputs["Emission Strength"].keyframe_insert(data_path="default_value", frame=47)

    cam = scene.camera
    cam.data.lens = 52
    add_cam_track(scene, cam, (0.35, -0.1, 0.0))
    for f, loc in [
        (1, (2.7, 2.5, 1.2)),
        (38, (2.4, 2.6, 0.9)),
        (72, (1.4, 3.0, 0.65)),
    ]:
        cam.location = loc
        cam.keyframe_insert(data_path="location", frame=f)

    bpy.ops.render.render(animation=True)
    print("Finished rendering visor-cartridge-snap")


if __name__ == "__main__":
    render_aegis_flyby()
    render_vulcan_hellspace()
    render_visor_cartridge_snap()
    print("ALL 3 BLENDER VIDEO PASSES COMPLETE.")
