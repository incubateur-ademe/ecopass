"use server"
import { prismaClient } from "../db/prismaClient"
import { auth } from "../services/auth/auth"
import { OrganizationRole, OrganizationType, UserRole, UserType } from "@prisma/client"
import jwt from "jsonwebtoken"
import { v4 as uuid } from "uuid"
import { sendWelcomeEmail } from "../services/emails/email"
import { canAccessAdminSpace } from "../utils/authorization/authorizations"

const sendPassword = async (email: string, accountId: string, citoyen?: boolean) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined")
  }

  const expires = new Date()
  expires.setHours(expires.getHours() + 24 * 7)
  const token = uuid()
  const resetToken = jwt.sign(
    {
      email: email.toLowerCase(),
      uuid: token,
      exp: Math.floor(expires.getTime() / 1000),
    },
    process.env.JWT_SECRET,
  )

  await prismaClient.account.update({
    where: { id: accountId },
    data: {
      resetPasswordToken: token,
    },
  })

  await sendWelcomeEmail(email.toLowerCase(), resetToken, citoyen)
}

export const createUserAndOrganization = async (
  email: string,
  organizationName: string,
  organizationType: OrganizationType,
) => {
  try {
    console.log(
      "[createUserAndOrganization] Starting - email:",
      email,
      "organization:",
      organizationName,
      "type:",
      organizationType,
    )
    const session = await auth()
    if (!session || !session.user || !canAccessAdminSpace(session.user.role)) {
      return { error: "Unauthorized" }
    }

    if (!email || !organizationName) {
      return { error: "Email et nom d'organisation sont requis" }
    }

    const validTypes = Object.values(OrganizationType)
    if (!validTypes.includes(organizationType)) {
      return { error: "Type d'organisation invalide" }
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { email: email.toLowerCase() },
    })
    if (existingUser) {
      return { error: "Un utilisateur avec cet email existe déjà" }
    }

    let organization = await prismaClient.organization.findFirst({
      where: { name: organizationName },
    })
    if (!organization) {
      organization = await prismaClient.organization.create({
        data: {
          name: organizationName,
          displayName: organizationName,
          type: organizationType,
          uniqueId: uuid(),
          brands: {
            create: {
              name: organizationName,
            },
          },
        },
      })
    }

    const hasOrganizationAdmin = await prismaClient.user.findFirst({
      where: {
        organizationId: organization.id,
        type: UserType.PROFESSIONNEL,
        organizationRole: OrganizationRole.ADMIN,
      },
      select: { id: true },
    })

    const user = await prismaClient.user.create({
      data: {
        email: email.toLowerCase(),
        organizationId: organization.id,
        type: UserType.PROFESSIONNEL,
        organizationRole: hasOrganizationAdmin ? OrganizationRole.READER : OrganizationRole.ADMIN,
        accounts: {
          create: {
            provider: "credentials",
            providerAccountId: email.toLowerCase(),
            type: "credentials",
            password: "",
          },
        },
      },
      include: {
        accounts: true,
      },
    })

    const account = user.accounts.find((acc) => acc.provider === "credentials")
    if (!account) {
      throw new Error("Account not found")
    }
    await sendPassword(email.toLowerCase(), user.accounts[0].id)

    return {
      success: true,
      message: "Utilisateur créé avec succès et email de bienvenue envoyé",
    }
  } catch (error) {
    console.error("Error creating user:", error)
    return {
      error: error instanceof Error ? error.message : "Erreur lors de la création de l'utilisateur",
    }
  }
}

export const createUser = async (email: string) => {
  try {
    const session = await auth()
    if (!session || !session.user || !canAccessAdminSpace(session.user.role)) {
      return { error: "Unauthorized" }
    }

    if (!email) {
      return { error: "Email est requis" }
    }

    const existingUser = await prismaClient.user.findUnique({
      where: { email: email.toLowerCase() },
    })
    if (existingUser) {
      return { error: "Un utilisateur avec cet email existe déjà" }
    }

    const user = await prismaClient.user.create({
      data: {
        email: email.toLowerCase(),
        type: UserType.CITOYEN,
        accounts: {
          create: {
            provider: "credentials",
            providerAccountId: email.toLowerCase(),
            type: "credentials",
            password: "",
          },
        },
      },
      include: {
        accounts: true,
      },
    })

    const account = user.accounts.find((acc) => acc.provider === "credentials")
    if (!account) {
      throw new Error("Account not found")
    }
    await sendPassword(email.toLowerCase(), user.accounts[0].id, true)

    console.log("[createUserAndOrganization] Completed - user:", user.id)
    return {
      success: true,
      message: "Utilisateur créé avec succès et email de bienvenue envoyé",
    }
  } catch (error) {
    console.error(`[createUserAndOrganization] Error:`, error)
    return {
      error: error instanceof Error ? error.message : "Erreur lors de la création de l'utilisateur",
    }
  }
}

export const changeOrganizationSettings = async (
  organizationId: string,
  settings: { type?: OrganizationType; noGTIN?: boolean },
) => {
  console.log("[changeOrganizationSettings] Starting - organizationId:", organizationId, "settings:", settings)
  const session = await auth()
  if (!session || !session.user || !canAccessAdminSpace(session.user.role)) {
    return { error: "Unauthorized" }
  }

  const result = await prismaClient.organization.update({
    where: { id: organizationId },
    data: {
      type: settings.type,
      noGTIN:
        settings.type === OrganizationType.Brand || settings.type === OrganizationType.BrandAndDistributor
          ? settings.noGTIN
          : false,
    },
  })
  console.log("[changeOrganizationSettings] Completed - organizationId:", organizationId)
  return result
}

export const changeBrandSettings = async (brandId: string, settings: { noGTIN: boolean }) => {
  console.log("[changeBrandSettings] Starting - brandId:", brandId, "settings:", settings)
  const session = await auth()
  if (!session || !session.user || !canAccessAdminSpace(session.user.role)) {
    return { error: "Unauthorized" }
  }

  const result = await prismaClient.brand.update({
    where: { id: brandId },
    data: {
      noGTIN: settings.noGTIN,
    },
  })
  console.log("[changeBrandSettings] Completed - brandId:", brandId)
  return result
}

export const changeOrganizationMemberRole = async (
  organizationId: string,
  memberId: string,
  role: OrganizationRole,
) => {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return { error: "Unauthorized" }
    }

    const currentUser = await prismaClient.user.findFirst({
      where: { id: session.user.id },
      select: { id: true, organizationId: true, organizationRole: true, role: true },
    })

    if (!currentUser) {
      return { error: "Unauthorized" }
    }

    if (
      currentUser.role !== UserRole.ADMIN &&
      (currentUser.organizationId !== organizationId || currentUser.organizationRole !== OrganizationRole.ADMIN)
    ) {
      return { error: "Unauthorized" }
    }

    const member = await prismaClient.user.findFirst({
      where: { id: memberId, organizationId },
      select: { id: true, organizationId: true, type: true, organizationRole: true },
    })

    if (!member) {
      return { error: "Utilisateur introuvable" }
    }

    if (role === OrganizationRole.READER && member.organizationRole === OrganizationRole.ADMIN) {
      const adminCount = await prismaClient.user.count({
        where: {
          organizationId,
          organizationRole: OrganizationRole.ADMIN,
        },
      })

      if (adminCount <= 1) {
        return { error: "Impossible de retirer le dernier admin de l'organisation" }
      }
    }

    await prismaClient.user.update({
      where: { id: memberId, organizationId },
      data: {
        organizationRole: role,
      },
    })

    return true
  } catch {
    return { error: "Erreur lors de la mise à jour des droits" }
  }
}

export const changeMemberRole = async (memberId: string, role: UserRole) => {
  console.log("[changeMemberRole] Starting - memberId:", memberId, "role:", role)
  try {
    const session = await auth()
    if (!session || !session.user || session.user.role !== UserRole.ADMIN) {
      return { error: "Unauthorized" }
    }

    await prismaClient.user.update({
      where: { id: memberId },
      data: {
        role: role || null,
        tokenVersion: { increment: 1 },
      },
    })
    console.log("[changeMemberRole] Completed - memberId:", memberId, "role:", role)
    return true
  } catch {
    return { error: "Erreur lors de la mise à jour des droits" }
  }
}
