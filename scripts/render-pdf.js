/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-unused-expressions -- osascript calls run() itself, and JXA calls zero-argument methods by reading them. */
// Draws every page of a PDF as a PNG on white, using macOS's own PDFKit through
// JavaScript for Automation, so no compiler or extra package is needed.
// Zero-argument methods are called by reading them, as JXA does: `t.concat;`.
// Usage: osascript -l JavaScript scripts/render-pdf.js <file.pdf> <out-dir> <prefix> <pixel-width>
// Prints one line of JSON: [{"file": "...", "width": 1880, "height": 2433}, ...]
ObjC.import("AppKit");
ObjC.import("PDFKit");

function run(argv) {
  const [pdfPath, outDir, prefix, widthArg] = argv;
  const targetWidth = Number(widthArg);
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(pdfPath));
  if (!doc || doc.isNil()) throw new Error(`could not open ${pdfPath}`);
  const cropBox = 1; // kPDFDisplayBoxCropBox
  const out = [];
  for (let i = 0; i < doc.pageCount; i++) {
    const page = doc.pageAtIndex(i);
    const box = page.boundsForBox(cropBox);
    const scale = targetWidth / box.size.width;
    const w = Math.round(box.size.width * scale);
    const h = Math.round(box.size.height * scale);
    const rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(
      // A graphics context needs 32 bits a pixel, so the picture has an alpha channel. It's filled white, so it stays opaque.
      null, w, h, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0,
    );
    const ctx = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep);
    $.NSGraphicsContext.saveGraphicsState;
    $.NSGraphicsContext.setCurrentContext(ctx);
    ctx.imageInterpolation = $.NSImageInterpolationHigh;
    $.NSColor.whiteColor.setFill;
    $.NSBezierPath.fillRect($.NSMakeRect(0, 0, w, h));
    const t = $.NSAffineTransform.transform;
    t.scaleBy(scale);
    t.translateXByYBy(-box.origin.x, -box.origin.y);
    t.concat;
    page.drawWithBox(cropBox);
    ctx.flushGraphics;
    $.NSGraphicsContext.restoreGraphicsState;
    const name = `${prefix}-${i + 1}.png`;
    const data = rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $({}));
    if (!data.writeToFileAtomically(`${outDir}/${name}`, true)) throw new Error(`could not write ${name}`);
    out.push({ file: name, width: w, height: h });
  }
  return JSON.stringify(out);
}
