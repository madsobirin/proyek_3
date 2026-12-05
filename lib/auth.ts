import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export type JWTPayload = {
  userId: number;
  role: string;
  email: string;
};

export async function getAuthUser(
  request: Request,
): Promise<JWTPayload | null> {
  try {
    let token: string | undefined;

    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      token = authHeader.slice(7);
    }

    if (!token) {
      const cookieStore = await cookies();
      token = cookieStore.get("token")?.value;
    }

    if (!token) return null;

    const { payload } = await jwtVerify(token, secret);
    const auth = payload as unknown as JWTPayload;
    const account = await prisma.account.findUnique({
      where: { id: auth.userId },
      select: { is_active: true },
    });

    if (!account?.is_active) return null;
    return auth;
  } catch {
    return null;
  }
}
