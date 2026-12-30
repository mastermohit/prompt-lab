import { POSTER_WIDTH, SIZES, type PosterSize } from "./poster";

const DPI: Record<PosterSize, number> = { a4: 300, "8x10": 300, a3: 220 };

async function render(node: HTMLElement, size: PosterSize): Promise<HTMLCanvasElement> {
  const { toCanvas } = await import("html-to-image");
  await document.fonts.ready;
  const pixels = (SIZES[size].width / 25.4) * DPI[size];
  return toCanvas(node, { pixelRatio: pixels / POSTER_WIDTH, cacheBust: false });
}

function save(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function exportPoster(node: HTMLElement, size: PosterSize, format: "pdf" | "png", name: string) {
  const canvas = await render(node, size);
  if (format === "png") {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("The browser could not create the image.");
    save(blob, `${name}.png`);
    return;
  }
  const { jsPDF } = await import("jspdf");
  const { width, height } = SIZES[size];
  const pdf = new jsPDF({ unit: "mm", format: [width, height], orientation: "portrait" });
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, width, height);
  save(pdf.output("blob"), `${name}.pdf`);
}
