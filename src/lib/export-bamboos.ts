import { jsPDF } from "jspdf";
import ExcelJS from "exceljs";
import { buildStateStatistics, StateStatItem } from "@/lib/state-stats";

export interface BambooPhotoDTO {
  id?: number;
  slotIndex: number;
  codigoFoto: string;
  etiqueta: string | null;
  url: string;
}

export interface BambooRecordDTO {
  id: number;
  codigoFicha: string;
  fechaRegistro: string;
  nombreParticipante: string;
  organizacion: string;
  numeroCedula: string;
  telefonoCelular: string;
  areaProtegida: string;
  abraeOInstitucion: string;
  estado: string;
  municipio: string;
  parroquia: string;
  localidad: string;
  sector: string;
  cuerpoAgua: string;
  distanciaAgua: number;
  nombreComunBambu: string;
  diametroMenor: number;
  diametroMayor: number;
  ubicacionMaps: string;
  estaturaPersonaEscala: string | null;
  fotos: BambooPhotoDTO[];
  createdAt: string;
}

function formatDateEs(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

async function normalizeImageToJpeg(
  src: string
): Promise<{ dataUrl: string; width: number; height: number } | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL("image/jpeg", 0.85),
        width: canvas.width,
        height: canvas.height,
      });
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadLogoPngDataUrl(): Promise<string | null> {
  try {
    const res = await fetch("/images/logo-fundambiente.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function renderRecordIntoPdf(
  doc: jsPDF,
  record: BambooRecordDTO,
  logoDataUrl: string | null,
  isFirstPage: boolean
) {
  if (!isFirstPage) {
    doc.addPage();
  }

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Banda institucional superior
  doc.setFillColor(17, 107, 56);
  doc.rect(0, 0, pageWidth, 24, "F");

  if (logoDataUrl) {
    try {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin, 4, 46, 16, 2, 2, "F");
      doc.addImage(logoDataUrl, "PNG", margin + 2, 5.5, 42, 13);
    } catch {
      // Si el logo falla, continúa con texto
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Ficha de Registro Comunitario de Bambú", logoDataUrl ? 66 : margin, 11);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    `Código: ${record.codigoFicha}   ·   Fecha: ${formatDateEs(record.fechaRegistro)}`,
    logoDataUrl ? 66 : margin,
    18
  );

  let y = 32;
  const rows: Array<[string, string]> = [
    ["Código de Ficha", record.codigoFicha],
    ["Fecha de Registro", formatDateEs(record.fechaRegistro)],
    ["Participante", record.nombreParticipante],
    ["Cédula", record.numeroCedula],
    ["Organización", record.organizacion],
    ["Teléfono Celular", record.telefonoCelular],
    ["Área Protegida", record.areaProtegida],
    ["ABRAE o Institución", record.abraeOInstitucion],
    ["Estado", record.estado],
    ["Municipio", record.municipio],
    ["Parroquia", record.parroquia],
    ["Localidad", record.localidad],
    ["Sector", record.sector],
    ["Cuerpo de Agua Cercano", record.cuerpoAgua],
    ["Distancia al Agua", `${record.distanciaAgua} metros`],
    ["Nombre Común del Bambú", record.nombreComunBambu],
    [
      "Diámetro del Culmo",
      `Menor: ${record.diametroMenor} cm  |  Mayor: ${record.diametroMayor} cm`,
    ],
    [
      "Estatura Escala (Foto 2)",
      record.estaturaPersonaEscala || "No registrada",
    ],
    ["Ubicación Google Maps", record.ubicacionMaps],
  ];

  // Tabla en 2 columnas (campo / valor)
  const colLabelW = 54;
  const colValueW = pageWidth - margin * 2 - colLabelW;

  for (let i = 0; i < rows.length; i++) {
    const [label, value] = rows[i];
    const wrapped = doc.splitTextToSize(value || "-", colValueW - 6);
    const rowHeight = Math.max(7.2, wrapped.length * 4.5 + 2.8);

    if (y + rowHeight > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }

    doc.setFillColor(i % 2 === 0 ? 244 : 255, i % 2 === 0 ? 249 : 255, i % 2 === 0 ? 244 : 255);
    doc.setDrawColor(215, 228, 218);
    doc.rect(margin, y, colLabelW, rowHeight, "FD");
    doc.rect(margin + colLabelW, y, colValueW, rowHeight, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(17, 107, 56);
    doc.text(label, margin + 3, y + 5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(25, 35, 30);
    doc.text(wrapped, margin + colLabelW + 3, y + 5);

    y += rowHeight;
  }

  // Galería fotográfica en tamaño amplio (2 fotos por fila)
  const sortedPhotos = [...(record.fotos || [])].sort(
    (a, b) => a.slotIndex - b.slotIndex
  );

  if (sortedPhotos.length === 0) {
    return;
  }

  doc.addPage();
  y = 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 107, 56);
  doc.text(
    `Evidencia Fotográfica · ${record.codigoFicha} (${sortedPhotos.length} imágenes)`,
    margin,
    y
  );
  y += 6;

  const gap = 8;
  const cardW = (pageWidth - margin * 2 - gap) / 2;
  const imgBoxH = 60;
  const cardH = imgBoxH + 14;

  for (let i = 0; i < sortedPhotos.length; i++) {
    const col = i % 2;
    if (col === 0 && i > 0) {
      y += cardH + 6;
    }
    if (y + cardH > pageHeight - 14) {
      doc.addPage();
      y = 18;
    }

    const x = margin + col * (cardW + gap);
    const photo = sortedPhotos[i];

    doc.setDrawColor(200, 220, 205);
    doc.setFillColor(248, 252, 248);
    doc.roundedRect(x, y, cardW, cardH, 2, 2, "FD");

    const normalized = await normalizeImageToJpeg(photo.url);
    if (normalized) {
      const maxImgW = cardW - 4;
      const maxImgH = imgBoxH - 4;
      const ratio = Math.min(
        maxImgW / normalized.width,
        maxImgH / normalized.height
      );
      const drawW = normalized.width * ratio;
      const drawH = normalized.height * ratio;
      const offsetX = x + (cardW - drawW) / 2;
      const offsetY = y + 2 + (maxImgH - drawH) / 2;
      doc.addImage(normalized.dataUrl, "JPEG", offsetX, offsetY, drawW, drawH);
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(17, 107, 56);
    const caption = photo.etiqueta || `Foto ${photo.codigoFoto}`;
    const captionLines = doc.splitTextToSize(caption, cardW - 6);
    doc.text(captionLines.slice(0, 2), x + 3, y + imgBoxH + 4.5);
  }
}

export async function exportBambooRecordToPdf(record: BambooRecordDTO) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logo = await loadLogoPngDataUrl();
  await renderRecordIntoPdf(doc, record, logo, true);
  doc.save(`${record.codigoFicha}_Fundambiente.pdf`);
}

export async function exportAllRecordsToPdf(records: BambooRecordDTO[]) {
  if (records.length === 0) return;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logo = await loadLogoPngDataUrl();

  for (let i = 0; i < records.length; i++) {
    await renderRecordIntoPdf(doc, records[i], logo, i === 0);
  }

  doc.save(`Reporte_Bambu_Fundambiente_${formatDateEs(new Date().toISOString()).replaceAll("/", "-")}.pdf`);
}

export async function exportRecordsToExcel(
  records: BambooRecordDTO[],
  fileName?: string
) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Fundambiente";
  workbook.created = new Date();

  // Hoja 1: Datos completos de las fichas
  const dataSheet = workbook.addWorksheet("Fichas de Bambú");
  dataSheet.columns = [
    { header: "Código", key: "codigoFicha", width: 14 },
    { header: "Fecha", key: "fecha", width: 13 },
    { header: "Participante", key: "nombreParticipante", width: 24 },
    { header: "Cédula", key: "numeroCedula", width: 15 },
    { header: "Organización", key: "organizacion", width: 24 },
    { header: "Teléfono", key: "telefonoCelular", width: 16 },
    { header: "Área Protegida", key: "areaProtegida", width: 24 },
    { header: "ABRAE / Institución", key: "abraeOInstitucion", width: 24 },
    { header: "Estado", key: "estado", width: 18 },
    { header: "Municipio", key: "municipio", width: 20 },
    { header: "Parroquia", key: "parroquia", width: 22 },
    { header: "Localidad", key: "localidad", width: 20 },
    { header: "Sector", key: "sector", width: 24 },
    { header: "Cuerpo de Agua", key: "cuerpoAgua", width: 16 },
    { header: "Distancia Agua (m)", key: "distanciaAgua", width: 16 },
    { header: "Bambú (Nombre Local)", key: "nombreComunBambu", width: 24 },
    { header: "Diámetro Menor (cm)", key: "diametroMenor", width: 18 },
    { header: "Diámetro Mayor (cm)", key: "diametroMayor", width: 18 },
    { header: "Estatura Escala (Foto 2)", key: "estaturaPersonaEscala", width: 20 },
    { header: "Google Maps", key: "ubicacionMaps", width: 34 },
    { header: "Fotos Cargadas", key: "fotosCount", width: 14 },
  ];

  const headerRow = dataSheet.getRow(1);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF116B38" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  headerRow.height = 24;

  for (const r of records) {
    dataSheet.addRow({
      codigoFicha: r.codigoFicha,
      fecha: formatDateEs(r.fechaRegistro),
      nombreParticipante: r.nombreParticipante,
      numeroCedula: r.numeroCedula,
      organizacion: r.organizacion,
      telefonoCelular: r.telefonoCelular,
      areaProtegida: r.areaProtegida,
      abraeOInstitucion: r.abraeOInstitucion,
      estado: r.estado,
      municipio: r.municipio,
      parroquia: r.parroquia,
      localidad: r.localidad,
      sector: r.sector,
      cuerpoAgua: r.cuerpoAgua,
      distanciaAgua: r.distanciaAgua,
      nombreComunBambu: r.nombreComunBambu,
      diametroMenor: r.diametroMenor,
      diametroMayor: r.diametroMayor,
      estaturaPersonaEscala: r.estaturaPersonaEscala || "-",
      ubicacionMaps: r.ubicacionMaps,
      fotosCount: `${r.fotos?.length || 0} / 9`,
    });
  }

  // Hoja 2: Galería Fotográfica con imágenes incrustadas visibles
  const photoSheet = workbook.addWorksheet("Galería Fotográfica");
  photoSheet.columns = [
    { header: "Código de Ficha", key: "codigoFicha", width: 16 },
    { header: "Nombre del Bambú", key: "nombreComunBambu", width: 24 },
    { header: "Participante", key: "participante", width: 24 },
    { header: "Código Toma", key: "codigoFoto", width: 13 },
    { header: "Descripción de la Foto", key: "etiqueta", width: 36 },
    { header: "Fotografía", key: "imagen", width: 32 },
  ];

  const photoHeader = photoSheet.getRow(1);
  photoHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF116B38" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  photoHeader.height = 24;

  let currentRow = 2;
  for (const record of records) {
    const sorted = [...(record.fotos || [])].sort(
      (a, b) => a.slotIndex - b.slotIndex
    );
    for (const photo of sorted) {
      const row = photoSheet.getRow(currentRow);
      row.values = [
        record.codigoFicha,
        record.nombreComunBambu,
        record.nombreParticipante,
        `Foto ${photo.codigoFoto}`,
        photo.etiqueta || `Fotografía ${photo.codigoFoto}`,
        "",
      ];
      row.height = 120;
      row.alignment = { vertical: "middle", wrapText: true };

      const normalized = await normalizeImageToJpeg(photo.url);
      if (normalized) {
        const base64 = normalized.dataUrl.split(",")[1];
        if (base64) {
          const imageId = workbook.addImage({
            base64,
            extension: "jpeg",
          });
          photoSheet.addImage(imageId, {
            tl: { col: 5, row: currentRow - 1 },
            ext: { width: 195, height: 145 },
          });
        }
      }
      currentRow += 1;
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download =
    fileName ||
    `Registros_Bambu_Fundambiente_${formatDateEs(new Date().toISOString()).replaceAll("/", "-")}.xlsx`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function renderStatePieChartPng(
  stats: StateStatItem[],
  totalRecords: number
): string | null {
  if (stats.length === 0) return null;
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = 205;
  const cy = 215;
  const radius = 148;
  const innerRadius = 64;

  let currentAngle = -Math.PI / 2;

  for (const item of stats) {
    const sliceAngle = (item.count / totalRecords) * Math.PI * 2;
    const endAngle = currentAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, currentAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Etiqueta de porcentaje en sectores suficientemente grandes (>= 5%)
    if (item.percentage >= 5) {
      const midAngle = currentAngle + sliceAngle / 2;
      const labelR = (radius + innerRadius) / 2 + 6;
      const lx = cx + Math.cos(midAngle) * labelR;
      const ly = cy + Math.sin(midAngle) * labelR;
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${item.percentage.toFixed(1)}%`, lx, ly);
    }

    currentAngle = endAngle;
  }

  // Centro estilo dona con total
  ctx.beginPath();
  ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.fillStyle = "#116B38";
  ctx.font = "bold 28px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(totalRecords), cx, cy - 8);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 12px Arial, sans-serif";
  ctx.fillText("FICHAS", cx, cy + 16);

  // Leyenda lateral derecha (top 10 + agrupado si hay más)
  const legendX = 395;
  let legendY = 48;
  ctx.textAlign = "left";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.fillText("Distribución por Estado", legendX, legendY);
  legendY += 24;

  const visibleStats = stats.slice(0, 12);
  for (const item of visibleStats) {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.roundRect(legendX, legendY - 6, 13, 13, 3);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 12px Arial, sans-serif";
    const label =
      item.estado.length > 21 ? `${item.estado.slice(0, 20)}…` : item.estado;
    ctx.fillText(label, legendX + 20, legendY + 1);

    ctx.fillStyle = "#116B38";
    ctx.font = "bold 12px Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `${item.count} (${item.percentage.toFixed(1)}%)`,
      canvas.width - 24,
      legendY + 1
    );
    ctx.textAlign = "left";
    legendY += 26;
  }

  if (stats.length > 12) {
    ctx.fillStyle = "#64748b";
    ctx.font = "italic 11px Arial, sans-serif";
    ctx.fillText(
      `+ ${stats.length - 12} estado(s) adicionales en la tabla inferior`,
      legendX,
      legendY + 4
    );
  }

  return canvas.toDataURL("image/png");
}

export async function exportStateStatsToPdf(records: BambooRecordDTO[]) {
  if (records.length === 0) return;

  const stats = buildStateStatistics(records);
  const topState = stats[0];
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logo = await loadLogoPngDataUrl();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  // Banda superior
  doc.setFillColor(17, 107, 56);
  doc.rect(0, 0, pageWidth, 24, "F");

  if (logo) {
    try {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin, 4, 46, 16, 2, 2, "F");
      doc.addImage(logo, "PNG", margin + 2, 5.5, 42, 13);
    } catch {
      // Continuar sin logo si falla carga
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(
    "Reporte Estadístico de Inscripciones por Estado",
    logo ? 66 : margin,
    11
  );
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    `Generado el ${formatDateEs(new Date().toISOString())} · Colección Nacional de Bambú`,
    logo ? 66 : margin,
    18
  );

  // Tarjetas resumen
  let y = 32;
  const boxGap = 4;
  const boxW = (pageWidth - margin * 2 - boxGap * 2) / 3;
  const summaries: Array<[string, string]> = [
    ["Total de Inscripciones", `${records.length} ficha(s)`],
    ["Estados Participantes", `${stats.length} entidad(es)`],
    [
      "Estado con Mayor Registro",
      `${topState.estado} (${topState.count} · ${topState.percentage.toFixed(1)}%)`,
    ],
  ];

  for (let i = 0; i < summaries.length; i++) {
    const bx = margin + i * (boxW + boxGap);
    doc.setFillColor(244, 249, 244);
    doc.setDrawColor(200, 224, 206);
    doc.roundedRect(bx, y, boxW, 18, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(17, 107, 56);
    doc.text(summaries[i][0].toUpperCase(), bx + 3, y + 6);
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const lines = doc.splitTextToSize(summaries[i][1], boxW - 6);
    doc.text(lines.slice(0, 2), bx + 3, y + 12);
  }

  y += 24;

  // Gráfico tipo torta incrustado
  const pieDataUrl = renderStatePieChartPng(stats, records.length);
  if (pieDataUrl) {
    const chartW = pageWidth - margin * 2;
    const chartH = (chartW * 420) / 760;
    doc.setDrawColor(220, 230, 222);
    doc.roundedRect(margin, y, chartW, chartH, 2, 2, "D");
    doc.addImage(pieDataUrl, "PNG", margin + 1, y + 1, chartW - 2, chartH - 2);
    y += chartH + 8;
  }

  // Tabla ranking por estado
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 107, 56);
  doc.text("Ranking Detallado por Estado (Mayor a Menor Inscripción)", margin, y);
  y += 5;

  const colWidths = [18, 92, 36, 36];
  const drawTableHeader = (topY: number) => {
    doc.setFillColor(17, 107, 56);
    doc.rect(margin, topY, pageWidth - margin * 2, 8, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("Pos.", margin + 4, topY + 5.3);
    doc.text("Estado", margin + colWidths[0] + 3, topY + 5.3);
    doc.text("Inscripciones", margin + colWidths[0] + colWidths[1] + 3, topY + 5.3);
    doc.text(
      "Porcentaje",
      margin + colWidths[0] + colWidths[1] + colWidths[2] + 3,
      topY + 5.3
    );
  };

  drawTableHeader(y);
  y += 8;

  for (let i = 0; i < stats.length; i++) {
    if (y + 7.5 > pageHeight - 16) {
      doc.addPage();
      y = 18;
      drawTableHeader(y);
      y += 8;
    }

    const row = stats[i];
    doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 252 : 255, i % 2 === 0 ? 248 : 255);
    doc.setDrawColor(220, 232, 223);
    doc.rect(margin, y, pageWidth - margin * 2, 7.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(17, 107, 56);
    doc.text(`#${row.rank}`, margin + 4, y + 5);

    doc.setFont("helvetica", i === 0 ? "bold" : "normal");
    doc.setTextColor(20, 30, 25);
    doc.text(row.estado, margin + colWidths[0] + 3, y + 5);
    doc.text(
      `${row.count}`,
      margin + colWidths[0] + colWidths[1] + 3,
      y + 5
    );
    doc.text(
      `${row.percentage.toFixed(1)}%`,
      margin + colWidths[0] + colWidths[1] + colWidths[2] + 3,
      y + 5
    );
    y += 7.5;
  }

  doc.save(
    `Reporte_Estados_Bambu_Fundambiente_${formatDateEs(new Date().toISOString()).replaceAll("/", "-")}.pdf`
  );
}

export async function exportStateStatsToExcel(records: BambooRecordDTO[]) {
  if (records.length === 0) return;

  const stats = buildStateStatistics(records);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Fundambiente";
  workbook.created = new Date();

  const summarySheet = workbook.addWorksheet("Estadísticas por Estado");
  summarySheet.columns = [
    { header: "Posición", key: "rank", width: 12 },
    { header: "Estado", key: "estado", width: 28 },
    { header: "Cantidad de Fichas", key: "count", width: 22 },
    { header: "Porcentaje (%)", key: "percentage", width: 18 },
    { header: "", key: "spacer", width: 4 },
  ];

  const headerRow = summarySheet.getRow(1);
  for (let c = 1; c <= 4; c++) {
    const cell = headerRow.getCell(c);
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF116B38" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  }
  headerRow.height = 24;

  for (const item of stats) {
    const row = summarySheet.addRow({
      rank: item.rank,
      estado: item.estado,
      count: item.count,
      percentage: Number(item.percentage.toFixed(2)),
    });
    row.getCell(1).alignment = { horizontal: "center" };
    row.getCell(3).alignment = { horizontal: "center" };
    row.getCell(4).alignment = { horizontal: "center" };
    if (item.rank === 1) {
      row.font = { bold: true, color: { argb: "FF116B38" } };
    }
  }

  const totalRow = summarySheet.addRow({
    rank: "",
    estado: "TOTAL GENERAL",
    count: records.length,
    percentage: 100,
  });
  totalRow.font = { bold: true };
  totalRow.getCell(3).alignment = { horizontal: "center" };
  totalRow.getCell(4).alignment = { horizontal: "center" };

  // Incrustar imagen del gráfico tipo torta junto a la tabla
  const pieDataUrl = renderStatePieChartPng(stats, records.length);
  if (pieDataUrl) {
    const base64 = pieDataUrl.split(",")[1];
    if (base64) {
      const imageId = workbook.addImage({
        base64,
        extension: "png",
      });
      summarySheet.addImage(imageId, {
        tl: { col: 5, row: 0 },
        ext: { width: 570, height: 315 },
      });
    }
  }

  // Hoja 2: Detalle ordenado por Estado
  const detailSheet = workbook.addWorksheet("Detalle por Estado");
  detailSheet.columns = [
    { header: "Estado", key: "estado", width: 22 },
    { header: "Municipio", key: "municipio", width: 22 },
    { header: "Parroquia", key: "parroquia", width: 22 },
    { header: "Código de Ficha", key: "codigoFicha", width: 16 },
    { header: "Fecha", key: "fecha", width: 14 },
    { header: "Participante", key: "participante", width: 26 },
    { header: "Organización", key: "organizacion", width: 24 },
    { header: "Bambú (Nombre Local)", key: "bambu", width: 24 },
  ];

  const detailHeader = detailSheet.getRow(1);
  detailHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF116B38" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
  });
  detailHeader.height = 24;

  const sortedRecords = [...records].sort((a, b) =>
    a.estado.localeCompare(b.estado, "es")
  );
  for (const r of sortedRecords) {
    detailSheet.addRow({
      estado: r.estado,
      municipio: r.municipio,
      parroquia: r.parroquia,
      codigoFicha: r.codigoFicha,
      fecha: formatDateEs(r.fechaRegistro),
      participante: r.nombreParticipante,
      organizacion: r.organizacion,
      bambu: r.nombreComunBambu,
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `Reporte_Estados_Bambu_Fundambiente_${formatDateEs(new Date().toISOString()).replaceAll("/", "-")}.xlsx`;
  anchor.click();
  URL.revokeObjectURL(url);
}
