import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getAuthUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (auth.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id: idParam } = await params;
    const id = parseInt(idParam);

    if (isNaN(id)) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const currentAccount = await prisma.account.findUnique({
      where: { id },
      select: { is_active: true, role: true },
    });

    if (!currentAccount) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan" },
        { status: 404 },
      );
    }
    if (currentAccount.role !== "user") {
      return NextResponse.json(
        { message: "Status hanya dapat diubah untuk akun user" },
        { status: 403 },
      );
    }

    const updatedAccount = await prisma.account.update({
      where: { id },
      data: { is_active: !currentAccount.is_active },
    });

    return NextResponse.json({
      message: `Status berhasil diubah menjadi ${updatedAccount.is_active ? "Aktif" : "Nonaktif"}`,
      is_active: updatedAccount.is_active,
    });
  } catch (error) {
    console.error("PATCH_ACCOUNT_ERROR:", error);
    return NextResponse.json(
      { message: "Gagal mengubah status" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (auth.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id: idParam } = await params;
    const id = parseInt(idParam);

    if (isNaN(id)) {
      return NextResponse.json({ message: "ID tidak valid" }, { status: 400 });
    }

    const account = await prisma.account.findUnique({
      where: { id },
      select: { role: true },
    });

    if (!account) {
      return NextResponse.json(
        { message: "Akun tidak ditemukan" },
        { status: 404 },
      );
    }
    if (account.role !== "user") {
      return NextResponse.json(
        { message: "Akun admin tidak dapat dihapus dari sini" },
        { status: 403 },
      );
    }

    await prisma.account.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Akun berhasil dihapus" });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { message: "Akun tidak ditemukan" },
          { status: 404 },
        );
      }
    }
    return NextResponse.json(
      { message: "Gagal menghapus akun" },
      { status: 500 },
    );
  }
}
