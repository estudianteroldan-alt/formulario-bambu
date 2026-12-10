import { NextResponse } from "next/server";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getRegistrationSetting,
  setRegistrationEnabled,
} from "@/lib/registration-setting";

export async function GET() {
  await connection();
  const setting = await getRegistrationSetting();
  return NextResponse.json(setting);
}

export async function PATCH(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: "No autorizado. Inicia sesión como administrador." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      enabled?: boolean;
      closedMessage?: string;
    };

    if (typeof body.enabled !== "boolean") {
      return NextResponse.json(
        { error: "El parámetro 'enabled' debe ser booleano." },
        { status: 400 }
      );
    }

    const updated = await setRegistrationEnabled(
      body.enabled,
      body.closedMessage
    );
    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error actualizando estado de registro:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la configuración de registro en la BD." },
      { status: 500 }
    );
  }
}
