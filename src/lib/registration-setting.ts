import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const REGISTRATION_SETTING_KEY = "bamboo_registration";

export const DEFAULT_CLOSED_MESSAGE =
  "El registro de fichas de bambú se encuentra temporalmente deshabilitado por el administrador.";

export interface RegistrationSettingState {
  enabled: boolean;
  closedMessage: string;
  persisted: boolean;
}

export async function getRegistrationSetting(): Promise<RegistrationSettingState> {
  if (!isDatabaseConfigured) {
    return {
      enabled: true,
      closedMessage: DEFAULT_CLOSED_MESSAGE,
      persisted: false,
    };
  }

  try {
    const existing = await prisma.systemSetting.findUnique({
      where: { key: REGISTRATION_SETTING_KEY },
    });

    if (!existing) {
      const created = await prisma.systemSetting.create({
        data: {
          key: REGISTRATION_SETTING_KEY,
          registrationEnabled: true,
          closedMessage: DEFAULT_CLOSED_MESSAGE,
        },
      });
      return {
        enabled: created.registrationEnabled,
        closedMessage: created.closedMessage,
        persisted: true,
      };
    }

    return {
      enabled: existing.registrationEnabled,
      closedMessage: existing.closedMessage,
      persisted: true,
    };
  } catch {
    return {
      enabled: true,
      closedMessage: DEFAULT_CLOSED_MESSAGE,
      persisted: false,
    };
  }
}

export async function setRegistrationEnabled(
  enabled: boolean,
  closedMessage?: string
): Promise<RegistrationSettingState> {
  if (!isDatabaseConfigured) {
    throw new Error("DATABASE_URL no configurada.");
  }

  const messageToSave = closedMessage?.trim() || DEFAULT_CLOSED_MESSAGE;

  const updated = await prisma.systemSetting.upsert({
    where: { key: REGISTRATION_SETTING_KEY },
    update: {
      registrationEnabled: enabled,
      closedMessage: messageToSave,
    },
    create: {
      key: REGISTRATION_SETTING_KEY,
      registrationEnabled: enabled,
      closedMessage: messageToSave,
    },
  });

  return {
    enabled: updated.registrationEnabled,
    closedMessage: updated.closedMessage,
    persisted: true,
  };
}
