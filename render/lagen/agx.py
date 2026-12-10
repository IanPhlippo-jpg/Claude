# AgX zoals Blender het toepast (view AgX, look 'AgX - Medium High Contrast', display sRGB), via de OCIO-config van
# Blender zelf. Draait in de Python van Blender (heeft PyOpenColorIO, OpenImageIO en numpy).
import os, numpy as np
import PyOpenColorIO as OCIO
import OpenImageIO as oiio

BLENDER = r'C:\Users\ianph\AppData\Local\Programs\Blender\blender-5.3.1-windows-x64'
CONFIG = os.path.join(BLENDER, '5.3', 'datafiles', 'colormanagement', 'config.ocio')
LOOK = 'AgX - Medium High Contrast'

_cpu = None
def cpu():
    """zelfde opbouw als Blender: LookTransform (scene_linear -> look-ruimte), dan DisplayViewTransform zonder look"""
    global _cpu
    if _cpu is None:
        cfg = OCIO.Config.CreateFromFile(CONFIG)
        g = OCIO.GroupTransform()
        src = 'Linear Rec.709'
        out = cfg.getLook(LOOK).getProcessSpace()
        lt = OCIO.LookTransform(); lt.setSrc(src); lt.setDst(out); lt.setLooks(LOOK); g.appendTransform(lt)
        dvt = OCIO.DisplayViewTransform(); dvt.setSrc(out); dvt.setDisplay('sRGB'); dvt.setView('AgX'); dvt.setLooksBypass(True)
        g.appendTransform(dvt)
        _cpu = cfg.getProcessor(g).getDefaultCPUProcessor()
    return _cpu

def agx(lin):
    """lineair Rec.709 (H x W x 3, float) -> display sRGB 0..1"""
    a = np.ascontiguousarray(lin, dtype=np.float32).copy()
    cpu().applyRGB(a)
    return np.clip(a, 0, 1)

def lees(pad):
    """EXR of PNG -> float32 H x W x 3"""
    b = oiio.ImageBuf(pad)
    px = b.get_pixels(oiio.FLOAT)
    return np.asarray(px, dtype=np.float32)[..., :3]

def schrijf_png(pad, rgb01):
    a = (np.clip(rgb01, 0, 1) * 255 + 0.5).astype(np.uint8)
    spec = oiio.ImageSpec(a.shape[1], a.shape[0], a.shape[2], oiio.UINT8)
    spec.attribute('oiio:UnassociatedAlpha', 1)  # alfa is een gewicht: RGB niet door alfa delen
    o = oiio.ImageOutput.create(pad); o.open(pad, spec); o.write_image(a); o.close()
