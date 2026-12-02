import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const branchId = searchParams.get("branchId");
    const requester = (searchParams.get("requester") || req.headers.get("x-user-username") || "").trim().toLowerCase();

    const where: any = {};
    if (branchId && branchId !== "ALL") {
      where.OR = [{ branchId }, { branchId: null }];
    }

    // Maestro (System Creator & Developer) is 100% invisible to ALL other accounts!
    if (requester !== "maestro") {
      where.username = { not: "maestro" };
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: "asc" },
      include: {
        branch: { select: { id: true, name: true, code: true } },
        specialistProfile: { select: { id: true, chairNumber: true, status: true } },
      },
    });

    // Extra belt-and-suspenders guard: never return maestro if requester !== 'maestro'
    const filtered = requester === "maestro" ? users : users.filter((u) => u.username.toLowerCase() !== "maestro");

    const safeUsers = filtered.map((u) => ({
      id: u.id,
      name: u.name,
      username: u.username,
      role: u.role,
      branchId: u.branchId,
      branchName: u.branch?.name || "إشراف عام على الصالون",
      phone: u.phone,
      pin: requester === "maestro" ? u.pin : "••••••",
      isActive: u.isActive,
      createdAt: u.createdAt,
      specialistId: u.specialistProfile?.id || null,
      chairNumber: u.specialistProfile?.chairNumber || null,
    }));

    return NextResponse.json({ success: true, users: safeUsers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, username, password, pin, role, branchId, phone } = body;

    if (!name || !username || !password) {
      return NextResponse.json(
        { success: false, error: "الاسم واسم المستخدم وكلمة المرور مطلوبة" },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, "");
    if (cleanUsername === "maestro") {
      return NextResponse.json(
        { success: false, error: "اسم المستخدم محجوز للنظام ولا يمكن تكراره" },
        { status: 403 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "اسم المستخدم مأخوذ بالفعل، يرجى اختيار اسم آخر" },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        username: cleanUsername,
        passwordHash: password.trim(),
        pin: pin?.trim() || "246810",
        role: role || "cashier",
        branchId: branchId || null,
        phone: phone?.trim() || null,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const requester = (body.requester || req.headers.get("x-user-username") || "").trim().toLowerCase();

    // Master Sovereign Control (Maestro ONLY): Disable or Enable ALL non-maestro accounts at once
    if (body.action === "TOGGLE_ALL_ACCOUNTS") {
      if (requester !== "maestro") {
        return NextResponse.json(
          { success: false, error: "صلاحية حصرية للمالك الأساسي فقط" },
          { status: 403 }
        );
      }
      const nextActive = Boolean(body.isActive);
      const result = await prisma.user.updateMany({
        where: { username: { not: "maestro" } },
        data: { isActive: nextActive },
      });
      return NextResponse.json({
        success: true,
        updatedCount: result.count,
        isActive: nextActive,
        message: nextActive
          ? "تم إعادة تفعيل جميع حسابات الصالون بنجاح 🟢"
          : "تم تعطيل جميع حسابات الصالون فوراً بنجاح 🚫",
      });
    }

    const { id, name, username, password, pin, role, branchId, phone, isActive } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "معرف المستخدم مطلوب" }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return NextResponse.json({ success: false, error: "المستخدم غير موجود" }, { status: 404 });
    }

    // Strict Protection: Maestro can NEVER be edited, disabled, or touched by anyone else!
    if (targetUser.username.toLowerCase() === "maestro" && requester !== "maestro") {
      return NextResponse.json(
        { success: false, error: "حساب محمي بالكامل ولا يمكن الوصول إليه" },
        { status: 403 }
      );
    }

    // Only Maestro can disable/modify the general_manager ('manager') account
    if (targetUser.role === "general_manager" && requester !== "maestro" && isActive === false) {
      return NextResponse.json(
        { success: false, error: "لا تملك صلاحية تعطيل حساب المدير العام" },
        { status: 403 }
      );
    }

    const cleanNewUsername = username ? username.trim().toLowerCase().replace(/\s+/g, "") : undefined;
    if (cleanNewUsername && cleanNewUsername !== targetUser.username) {
      if (cleanNewUsername === "maestro") {
        return NextResponse.json({ success: false, error: "اسم المستخدم محجوز" }, { status: 403 });
      }
      const exists = await prisma.user.findUnique({
        where: { username: cleanNewUsername },
      });
      if (exists) {
        return NextResponse.json(
          { success: false, error: "اسم المستخدم مأخوذ بالفعل" },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(name && { name: name.trim() }),
        ...(cleanNewUsername && { username: cleanNewUsername }),
        ...(password && { passwordHash: password.trim() }),
        ...(pin && { pin: pin.trim() }),
        ...(role && { role }),
        ...(branchId !== undefined && { branchId: branchId || null }),
        ...(phone !== undefined && { phone: phone?.trim() || null }),
        ...(isActive !== undefined && targetUser.username !== "maestro" && { isActive: Boolean(isActive) }),
      },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
