from OCP.STEPCAFControl import STEPCAFControl_Reader
from OCP.TDocStd import TDocStd_Document
from OCP.TCollection import TCollection_ExtendedString
from OCP.XCAFDoc import XCAFDoc_DocumentTool
from OCP.TDF import TDF_Label
from OCP.collections import Sequence_TDF_Label as TDF_LabelSequence
import hashlib
from pathlib import Path
import sys
import numpy as np

# CAD instance indices are revision-specific. Never silently remap the motion paths.
if (
    hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()
    != "5bf3a2cc8412854b90bf73fbe4eac32cb46256bfd96c02277ef9d566554d1568"
):
    raise ValueError(
        "Anderer CAD-Stand. Bitte die Zuordnung der Bauteile und Bewegungen prüfen."
    )
doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
r = STEPCAFControl_Reader()
print(r.ReadFile(sys.argv[1]), flush=True)
r.Transfer(doc)
st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
roots = TDF_LabelSequence()
st.GetFreeShapes(roots)
parts = {}
items = []


def walk(l, M, assembly="frame"):
    L = st.GetLocation_s(l).Transformation()
    m = M @ np.array(
        [[L.Value(i, j) for j in range(1, 5)] for i in range(1, 4)] + [[0, 0, 0, 1]]
    )
    ref = TDF_Label()
    if st.GetReferredShape_s(l, ref):
        l = ref
    if st.IsAssembly_s(l):
        children = TDF_LabelSequence()
        st.GetComponents_s(l, children)
        for i in range(children.Length()):
            walk(children.Value(i + 1), m, assembly)
    else:
        k = (assembly, l.Tag())
        if k not in parts:
            parts[k] = (len(parts), st.GetShape_s(l))
        items.append((parts[k][0], m))


for i in range(roots.Length()):
    walk(roots.Value(i + 1), np.eye(4))
print(len(items), len(parts), flush=True)

from OCP.BRepTools import BRepTools
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.BRepMesh import BRepMesh_IncrementalMesh
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_FACE, TopAbs_REVERSED
from OCP.TopoDS import TopoDS
from OCP.TopLoc import TopLoc_Location
from OCP.BRep import BRep_Tool
import json, struct
from tron3d import write_model

from elite_parts import add_parts

assert (len(parts), len(items)) == (196, 596)
add_parts(parts, items, sys.argv[2])
assert (len(parts), len(items)) == (201, 604)
locker = Path(sys.argv[3])
if (
    hashlib.sha256(locker.read_bytes()).hexdigest()
    != "3cf7b16edb9cfc399201dc2c90c997aca67875104dcc4514d697f73e29da4df9"
):
    raise ValueError("Check Supersonic lock revision and pin offsets")
doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
r = STEPCAFControl_Reader()
r.ReadFile(str(locker))
r.Transfer(doc)
st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
roots = TDF_LabelSequence()
st.GetFreeShapes(roots)
walk(roots.Value(1), np.eye(4), "supersonic")
lock = items[604:]
del items[604:]
assert [i for i, _ in lock] == [
    201,
    202,
    203,
    204,
    205,
    206,
    203,
    203,
    203,
    207,
    208,
    209,
]
# Local +Y faces out. Register the end of the mating pin on each existing
# chassis post. The supplied pin is a reference, never duplicate it in situ.
for side, y, z, tip in [
    (-1, -92, -122, -26),
    (-1, -13, 90, -22),
    (1, -92, -122, 66),
    (1, -13, 90, 62),
]:
    frame = np.eye(4)
    frame[:3, :3] = [[0, side, 0], [-side, 0, 0], [0, 0, 1]]
    frame[:3, 3] = [tip - side * (lock[9][1][1, 3] + 9.95), y, z]
    items.extend((i, frame @ m) for i, m in lock if i != 207)
# TRON 7.0 Elite has the same four mounting axes as the Elite.
canopy = Path(sys.argv[4])
if (
    hashlib.sha256(canopy.read_bytes()).hexdigest()
    != "6e46a8128a109c0f9e29485defb845b00093568fff31cbb88c230cf0ddd4135e"
):
    raise ValueError("Check canopy pad centres before registering a new revision")
doc = TDocStd_Document(TCollection_ExtendedString("XCAF"))
r = STEPCAFControl_Reader()
r.ReadFile(str(canopy))
r.Transfer(doc)
st = XCAFDoc_DocumentTool.ShapeTool_s(doc.Main())
roots = TDF_LabelSequence()
st.GetFreeShapes(roots)
walk(roots.Value(1), np.eye(4), "canopy")
assert len(items) == 649 and np.allclose(items[-1][1], np.eye(4))
items[-1] = (
    210,
    np.array([[-1, 0, 0, 20], [0, 1, 0, 0], [0, 0, -1, 0], [0, 0, 0, 1.0]]),
)


def fit_canopy(v):
    x, y, z = v.T
    # Keep the original hole centres and silhouette. Flex only the local
    # seats laterally to meet the posts and clear the M9 boss at the front.
    for lock_id, seat, pilot in [(604, 44.1, 4.05), (615, 42.1, 4.525)]:
        _, housing = items[lock_id]
        dy, dz = y - housing[1, 3], z + housing[2, 3]
        radius = np.hypot(dy, dz)
        rim = np.abs(radius - pilot) < 0.001
        assert all(np.any(rim & (x * side > 0)) for side in (-1, 1))
        inset = abs(housing[0, 3] - 20) + 6.5
        a = np.clip((radius - 11) / 32, 0, 1)
        x += np.sign(x) * (inset - seat) * (1 - a * a * (3 - 2 * a))
        if pilot < 4.5:
            radial = (4.525 - pilot) * np.clip((7 - radius) / (7 - pilot), 0, 1)
            y += dy * radial / np.maximum(radius, 1)
            z += dz * radial / np.maximum(radius, 1)
    return v


def edge_trim():
    """Illustrative U profile TR694-601, dimensions in mm (Elite p. 54)."""
    from OCP.gp import gp_Pnt, gp_Vec
    from OCP.BRepBuilderAPI import BRepBuilderAPI_MakePolygon, BRepBuilderAPI_MakeFace
    from OCP.BRepPrimAPI import BRepPrimAPI_MakePrism
    from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut

    def prism(points, vector):
        wire = BRepBuilderAPI_MakePolygon()
        for point in points:
            wire.Add(gp_Pnt(*point))
        wire.Close()
        face = BRepBuilderAPI_MakeFace(wire.Wire()).Face()
        return BRepPrimAPI_MakePrism(face, gp_Vec(*vector)).Shape()

    # Two lips over the 2 mm carbon edge and a rounded outer spine.
    profile = [(-1.05, 5, 0), (-1.05, 0, 0), (1.05, 0, 0),
               (1.05, 5, 0), (2.45, 5, 0), (2.55, 2, 0)]
    profile.extend((2.55*np.cos(a), -1.8*np.sin(a), 0)
                   for a in np.linspace(0, np.pi, 33))
    profile.extend([(-2.55, 2, 0), (-2.45, 5, 0)])
    strip = prism(profile, (0, 0, 12))
    bevel = prism([(-4, 1, 13), (-4, 6, 8), (-4, 6, 13)], (8, 0, 0))
    return BRepAlgoAPI_Cut(strip, bevel).Shape()


meshes = []
bs = bytearray()
for i, shape in [*parts.values(), (213, edge_trim())]:
    BRepMesh_IncrementalMesh(
        shape,
        0.003 if i in (2, 55, 64, 152, 154) else 0.11 if i == 210 else 0.035,
        False,
        0.16 if i in (2, 55, 64, 152, 154) else 0.16 if i == 210 else 0.24,
        True,
    )
    exp = TopExp_Explorer(shape, TopAbs_FACE)
    v = []
    ids = []
    while exp.More():
        face = TopoDS.Face(exp.Current())
        loc = TopLoc_Location()
        tri = BRep_Tool.Triangulation_s(face, loc)
        if tri is None:
            # The default mesher skips six conical surfaces. Sample only full CAD
            # cones whose exact area matches their untrimmed parameter domain.
            surf = BRep_Tool.Surface_s(face)
            assert surf.DynamicType().Name() == "Geom_ConicalSurface"
            a, b, c, d = BRepTools.UVBounds_s(face)
            prop = GProp_GProps()
            BRepGProp.SurfaceProperties_s(face, prop)
            assert abs(b - a - 2 * np.pi) < 1e-6
            radius = lambda q: surf.Value(a, q).Distance(surf.Value(a + np.pi, q)) / 2
            area = np.pi * (radius(c) + radius(d)) * (d - c)
            print("cone", i, area, prop.Mass(), flush=True)
            assert abs(area - prop.Mass()) < 1.0e-4
            for j, u in enumerate(np.linspace(a, b, 97)):
                p = len(v)
                v.extend([surf.Value(u, q).Coord() for q in (c, d)])
                if j:
                    triangles = [p - 2, p, p + 1, p - 2, p + 1, p - 1]
                    ids.extend(
                        triangles[::-1]
                        if face.Orientation() == TopAbs_REVERSED
                        else triangles
                    )
            exp.Next()
            continue
        tr = loc.Transformation()
        start = len(v) - 1
        rev = face.Orientation() == TopAbs_REVERSED
        for j in range(1, tri.NbNodes() + 1):
            v.append(tri.Node(j).Transformed(tr).Coord())
        for j in range(1, tri.NbTriangles() + 1):
            a, b, c = tri.Triangle(j).Get()
            if rev:
                b, c = c, b
            ids.extend([a + start, b + start, c + start])
        exp.Next()
    print(i, len(v), len(ids) // 3, flush=True)
    v = np.array(v)
    if i == 210:
        v = fit_canopy(v)
    if i == 213:
        trim = (v, ids)
        continue
    meshes.append(v)
    bs.extend(struct.pack("<II", len(v), len(ids)))
    bs.extend(v.astype("<f4").tobytes())
    bs.extend(np.array(ids, dtype="<u4").tobytes())

assert (len(parts), len(items)) == (211, 649)
assert [i for i, v in enumerate(meshes) if not len(v)] == []
# Round illustrative seals on both sides of the 0.9 mm shell (p.58).
# The inner face is at 6.5, the outer at 7.4 in housing coordinates.
seal_radius = 0.55
for center, major in [(7.4 + seal_radius, 6.05), (6.5 - seal_radius, 5.18)]:
    u, v = np.mgrid[:64, :16]
    angle, section = u * np.pi / 32, v * np.pi / 8
    radius = major + seal_radius * np.cos(section)
    points = np.stack([radius * np.cos(angle), center + seal_radius * np.sin(section),
                       radius * np.sin(angle)], axis=-1)
    a = u * 16 + v
    b, c = np.roll(a, -1, 1), np.roll(a, -1, 0)
    d = np.roll(b, -1, 0)
    faces = np.stack([a, b, c, c, b, d], axis=-1)
    bs.extend(struct.pack("<II", a.size, faces.size))
    bs.extend(points.astype("<f4").tobytes())
    bs.extend(faces.astype("<u4").tobytes())
for housing in [604, 615, 626, 637]:
    # Seat the 3 mm nut against the inner O-ring.
    nut = items[housing + 10][1]
    nut[:3, 3] = items[housing][1][:3] @ np.array([0, 6.5 - 2 * seal_radius - 1.5, 0, 1])
    items.extend((kind, items[housing][1]) for kind in (211, 212))
v, ids = trim
bs.extend(struct.pack("<II", len(v), len(ids)))
bs.extend(v.astype("<f4").tobytes())
bs.extend(np.array(ids, dtype="<u4").tobytes())
# Use the front edge of each lower plate, from the skid towards the nose.
for plate in [232, 255]:
    kind, matrix = items[plate]
    points = meshes[kind] @ matrix[:3, :3].T + matrix[:3, 3]
    endpoints = []
    for yz in [(-187.35, -161.137), (-103.143, -237.87)]:
        edge = points[np.linalg.norm(points[:, 1:] - yz, axis=1) < .01]
        assert np.isclose(np.ptp(edge[:, 0]), 2)
        endpoints.append((edge.max(0) + edge.min(0)) / 2)
    up = endpoints[1] - endpoints[0]
    up /= np.linalg.norm(up)
    across = np.array([-1., 0., 0.])
    frame = np.eye(4)
    frame[:3, :3] = np.column_stack((across, np.cross(up, across), up))
    frame[:3, 3] = endpoints[0] + 1.8 * up
    items.append((213, frame))

data = [[i, *M[:3].flatten().round(10).tolist()] for i, M in items]
# Preserve anonymous instance transforms. Do not export any original CAD names.
write_model(Path("elite"), data, bytes(bs))

# Search works on the introductory pages before the mesh download starts.
Path("elite/types.js").write_text(
    "const partTypes=" + json.dumps([r[0] for r in data], separators=(",", ":")) + ";\n"
)
