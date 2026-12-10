import { NextResponse } from "next/server";
import { connection } from "next/server";
import { BAMBOO_PHOTO_SPECS } from "@/data/bamboos";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { getRegistrationSetting } from "@/lib/registration-setting";

interface IncomingPhoto {
  slotIndex: number;
  codigoFoto?: string;
  url: string;
  etiqueta?: string;
}

interface IncomingBambooPayload {
  codigoFicha?: string;
  fechaRegistro?: string;
  nombreParticipante?: string;
  organizacion?: string;
  numeroCedula?: string;
  telefonoCelular?: string;
  areaProtegida?: string;
  abraeOInstitucion?: string;
  estado?: string;
  municipio?: string;
  parroquia?: string;
  localidad?: string;
  sector?: string;
  cuerpoAgua?: string;
  distanciaAgua?: number;
  nombreComunBambu?: string;
  diametroMenor?: number;
  diametroMayor?: number;
  ubicacionMaps?: string;
  estaturaPersonaEscala?: string;
  fotos?: IncomingPhoto[];
}

export async function GET() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "Acceso restringido al administrador." },
      { status: 401 }
    );
  }

  if (!isDatabaseConfigured) {
    return NextResponse.json({ records: [], persisted: false });
  }

  try {
    const records = await prisma.bambooRecord.findMany({
      orderBy: { createdAt: "desc" },
      include: { fotos: { orderBy: { slotIndex: "asc" } } },
    });
    return NextResponse.json({ records, persisted: true });
  } catch (error) {
    console.error("Error consultando registros de bambú:", error);
    return NextResponse.json(
      { error: "No se pudieron consultar los registros." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const setting = await getRegistrationSetting();
    if (!setting.enabled) {
      return NextResponse.json(
        {
          error:
            setting.closedMessage ||
            "El registro de fichas de bambú está temporalmente deshabilitado.",
        },
        { status: 403 }
      );
    }

    const body = (await request.json()) as IncomingBambooPayload;

    const requiredTextFields: Array<[keyof IncomingBambooPayload, string]> = [
      ["nombreParticipante", "Nombre del participante"],
      ["organizacion", "Organización"],
      ["numeroCedula", "Número de cédula"],
      ["telefonoCelular", "Teléfono celular"],
      ["areaProtegida", "Área Protegida"],
      ["abraeOInstitucion", "ABRAE o Institución"],
      ["estado", "Estado"],
      ["municipio", "Municipio"],
      ["parroquia", "Parroquia"],
      ["localidad", "Localidad"],
      ["sector", "Sector"],
      ["cuerpoAgua", "Cuerpo de agua cercano"],
      ["nombreComunBambu", "Nombre común local del bambú"],
      ["ubicacionMaps", "Ubicación (Google Maps)"],
    ];

    for (const [key, label] of requiredTextFields) {
      const value = body[key];
      if (typeof value !== "string" || value.trim().length === 0) {
        return NextResponse.json(
          { error: `El campo "${label}" es obligatorio.` },
          { status: 400 }
        );
      }
    }

    const isNoWaterBody = body.cuerpoAgua?.trim() === "Ninguno";
    const hasMissingDistance =
      body.distanciaAgua === undefined ||
      body.distanciaAgua === null ||
      String(body.distanciaAgua).trim() === "";
    const distancia = isNoWaterBody ? 0 : Number(body.distanciaAgua);
    const menor = Number(body.diametroMenor);
    const mayor = Number(body.diametroMayor);

    if (!isNoWaterBody && (hasMissingDistance || Number.isNaN(distancia) || distancia < 0)) {
      return NextResponse.json(
        { error: "La distancia al agua debe ser un valor numérico válido." },
        { status: 400 }
      );
    }

    if (Number.isNaN(menor) || menor <= 0 || Number.isNaN(mayor) || mayor <= 0) {
      return NextResponse.json(
        { error: "Los diámetros del culmo deben ser mayores a 0." },
        { status: 400 }
      );
    }

    if (mayor < menor) {
      return NextResponse.json(
        { error: "El diámetro mayor no puede ser menor al diámetro menor." },
        { status: 400 }
      );
    }

    const fotos = Array.isArray(body.fotos) ? body.fotos.slice(0, 9) : [];
    const requiredSpecs = BAMBOO_PHOTO_SPECS.filter((spec) => spec.required);
    const missingPhotos = requiredSpecs.filter(
      (spec) =>
        !fotos.some(
          (f) =>
            (f.codigoFoto === spec.code || f.slotIndex === spec.slotIndex) &&
            typeof f.url === "string" &&
            f.url.trim().length > 0
        )
    );

    if (missingPhotos.length > 0) {
      return NextResponse.json(
        {
          error: `Faltan fotografías obligatorias: ${missingPhotos
            .map((p) => `Foto ${p.code}`)
            .join(", ")}.`,
        },
        { status: 400 }
      );
    }

    // Si aún no hay DATABASE_URL en .env, respondemos con éxito de demostración
    if (!isDatabaseConfigured) {
      return NextResponse.json(
        {
          persisted: false,
          record: {
            codigoFicha: body.codigoFicha || "BAMBÚ-001",
            fechaRegistro: body.fechaRegistro || new Date().toISOString(),
            fotosCount: fotos.length,
          },
          message:
            "Ficha validada correctamente. Conecta PostgreSQL en DATABASE_URL para almacenar los registros de forma permanente.",
        },
        { status: 201 }
      );
    }

    // Generar código definitivo en servidor para evitar duplicados concurrentes
    const latest = await prisma.bambooRecord.findFirst({
      orderBy: { id: "desc" },
      select: { id: true, codigoFicha: true },
    });
    const match = latest?.codigoFicha.match(/(\d+)$/);
    const nextNumber = latest
      ? match
        ? Number(match[1]) + 1
        : latest.id + 1
      : 1;
    const codigoDefinitivo = `BAMBÚ-${String(nextNumber).padStart(3, "0")}`;

    const created = await prisma.bambooRecord.create({
      data: {
        codigoFicha: codigoDefinitivo,
        fechaRegistro: body.fechaRegistro
          ? new Date(body.fechaRegistro)
          : new Date(),
        nombreParticipante: body.nombreParticipante!.trim(),
        organizacion: body.organizacion!.trim(),
        numeroCedula: body.numeroCedula!.trim().toUpperCase(),
        telefonoCelular: body.telefonoCelular!.trim(),
        areaProtegida: body.areaProtegida!.trim(),
        abraeOInstitucion: body.abraeOInstitucion!.trim(),
        estado: body.estado!.trim(),
        municipio: body.municipio!.trim(),
        parroquia: body.parroquia!.trim(),
        localidad: body.localidad!.trim(),
        sector: body.sector!.trim(),
        cuerpoAgua: body.cuerpoAgua!.trim(),
        distanciaAgua: distancia,
        nombreComunBambu: body.nombreComunBambu!.trim(),
        diametroMenor: menor,
        diametroMayor: mayor,
        ubicacionMaps: body.ubicacionMaps!.trim(),
        estaturaPersonaEscala: body.estaturaPersonaEscala?.trim() || null,
        fotos: {
          create: fotos.map((f, index) => {
            const matchedSpec = BAMBOO_PHOTO_SPECS.find(
              (s) => s.slotIndex === f.slotIndex || s.code === f.codigoFoto
            );
            return {
              slotIndex: f.slotIndex || index + 1,
              codigoFoto:
                f.codigoFoto || matchedSpec?.code || String(index + 1),
              etiqueta:
                f.etiqueta || matchedSpec?.title || `Fotografía ${index + 1}`,
              url: f.url,
            };
          }),
        },
      },
      include: { fotos: true },
    });

    return NextResponse.json(
      {
        persisted: true,
        record: created,
        message: "Ficha de bambú registrada exitosamente en la base de datos.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error guardando ficha de bambú:", error);
    return NextResponse.json(
      { error: "Error interno al procesar la ficha de bambú." },
      { status: 500 }
    );
  }
}
