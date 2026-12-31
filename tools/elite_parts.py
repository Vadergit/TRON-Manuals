"""Additional Elite parts, in mm. Keep the original instance numbers stable."""

import hashlib
from pathlib import Path

import numpy as np
from OCP.BRep import BRep_Builder
from OCP.BRepAlgoAPI import BRepAlgoAPI_Cut
from OCP.BRepBuilderAPI import BRepBuilderAPI_MakePolygon, BRepBuilderAPI_MakeFace
from OCP.BRepPrimAPI import BRepPrimAPI_MakeCylinder, BRepPrimAPI_MakePrism
from OCP.gp import gp_Ax2, gp_Dir, gp_Pnt, gp_Vec, gp_Trsf
from OCP.STEPControl import STEPControl_Reader
from OCP.TopAbs import TopAbs_SOLID
from OCP.TopExp import TopExp_Explorer
from OCP.TopLoc import TopLoc_Location
from OCP.TopoDS import TopoDS_Compound


def tray(source):
    if (
        hashlib.sha256(Path(source).read_bytes()).hexdigest()
        != "4ff5cbeee1ada7c1402b42c7cca6587710f79109f79e0991cd14c56a59e9de00"
    ):
        raise ValueError("Check tray revision and exploded offsets")
    reader = STEPControl_Reader()
    reader.ReadFile(source)
    reader.TransferRoots()
    solids = TopExp_Explorer(reader.OneShape(), TopAbs_SOLID)
    # STEP exploded in Y. The support foot sits on the 2 mm tray.
    # The countersunk screws turn about their own local Y axes.
    a = np.deg2rad(5)
    c, s = np.cos(a), np.sin(a)
    frame = np.eye(4)
    frame[:3, :3] = [[1, 0, 0], [0, c, -s], [0, s, c]]
    frame[:3, 3] = [20, -128.03, 66.01] - frame[:3, :3] @ [0, 8, 305.5]
    for origin, seat in [
        ((0, 0, 0), (0, 0, 0)),
        ((0, 15.391, 0), (0, 2, 0)),
        ((11.8, -42.212, 300), (11.8, -0.35, 300)),
        ((11.8, -42.212, 311), (11.8, -0.35, 311)),
    ]:
        shift = gp_Trsf()
        shift.SetTranslation(gp_Vec(*(-np.array(origin, dtype=float))))
        pose = frame.copy()
        pose[:3, 3] += pose[:3, :3] @ seat
        yield solids.Current().Moved(TopLoc_Location(shift)), pose
        solids.Next()
    assert not solids.More()


def compound(shapes):
    b = BRep_Builder()
    group = TopoDS_Compound()
    b.MakeCompound(group)
    for shape in shapes:
        b.Add(group, shape)
    return group


def prism(points, z, h):
    wire = BRepBuilderAPI_MakePolygon()
    for x, y in points:
        wire.Add(gp_Pnt(x, y, z))
    wire.Close()
    return BRepPrimAPI_MakePrism(
        BRepBuilderAPI_MakeFace(wire.Wire()).Face(), gp_Vec(0, 0, h)
    ).Shape()


def block(x, y, z, h, d=1):
    return prism(
        [
            (-x + d, -y),
            (x - d, -y),
            (x, -y + d),
            (x, y - d),
            (x - d, y),
            (-x + d, y),
            (-x, y - d),
            (-x, -y + d),
        ],
        z,
        h,
    )


def cylinder(x, y, z, r, h):
    return BRepPrimAPI_MakeCylinder(
        gp_Ax2(gp_Pnt(x, y, z), gp_Dir(0, 0, 1)), r, h
    ).Shape()


def servo():
    # Illustrative KST X20-2208 V8 / X20-1035 V3 envelope, April 2025.
    # Local +Z points towards the horn. Holes follow the Elite washer axes.
    ears = block(27.5, 10, 0, 2.5, 1.6)
    for x in (-24.75, 24.75):
        for y in (-5, 5):
            ears = BRepAlgoAPI_Cut(ears, cylinder(x, y, -1, 2.5, 5)).Shape()
    shell = [
        ears,
        block(19.8, 9.8, -28.3, 3, 1.7),
        block(19.55, 9.4, -25.3, 25.3, 1.3),
        block(20, 10, 2.5, 7.5, 1.6),
        block(19.4, 9.4, 10, 0.55, 1.7),
        cylinder(-9.65, 0, 10.55, 8, 1.15),
    ]
    for j in range(10):
        shell.append(block(20, 10, -24.9 + j * 2.5, 1.67, 1.5))
    steel = [cylinder(-9.65, 0, 11.7, 4.6, 0.48)]
    spline = [
        (-9.65 + r * np.cos(t), r * np.sin(t))
        for t, r in zip(np.arange(50) * np.pi / 25, [3, 2.72] * 25)
    ]
    steel.append(
        BRepAlgoAPI_Cut(
            prism(spline, 12.18, 3.5), cylinder(-9.65, 0, 12, 1.5, 4)
        ).Shape()
    )
    for x in (-17, 17):
        for y in (-7, 7):
            socket = [
                (x + 0.73 * np.cos(t), y + 0.73 * np.sin(t))
                for t in np.arange(6) * np.pi / 3
            ]
            steel.append(
                BRepAlgoAPI_Cut(
                    cylinder(x, y, 10.55, 1.4, 0.44), prism(socket, 10.62, 0.6)
                ).Shape()
            )
    return compound(shell), compound(steel)


def add_parts(parts, items, source):
    for shape, pose in tray(source):
        i = len(parts)
        parts["tray" + str(i)] = (i, shape)
        items.append((i, pose))
    shell, steel = servo()
    for key, (i, _) in parts.items():
        if i in (16, 67):
            parts[key] = (i, shell)
    parts["output"] = (200, steel)
    for idx, bolt, depth in [
        (29, 46, 17.7),
        (161, 173, 17.7),
        (290, 299, 17.7),
        (304, 313, 17.7),
    ]:
        i, pose = items[idx]
        # Register the spline centre on the existing horn screw axis.
        pose[:3, 3] = items[bolt][1][:3, 3] - pose[:3, :3] @ [-9.65, 0, depth]
        items.append((200, pose))
