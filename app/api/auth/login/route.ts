import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { username, password, pin } = await req.json();

    if (!username || !password || !pin) {
      return NextResponse.json(
        { success: false, error: "برجاء إدخال اسم المستخدم وكلمة المرور ورمز الـ PIN السري" },
        { status: 400 }
      );
    }

    // Check System Lock (Master Kill Switch)
    const settings = await prisma.systemSettings.findFirst();
    const isLocked = settings?.systemLocked || false;

    const cleanUsername = username.trim().toLowerCase();

    // Find User strictly by exact single-word username
    const user = await prisma.user.findUnique({
      where: { username: cleanUsername },
      include: {
        branch: true,
        specialistProfile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    // Strict Per-User Password Check
    if (user.passwordHash !== password.trim()) {
      return NextResponse.json(
        { success: false, error: "كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    // Strict Per-User PIN Check
    if (user.pin !== pin.trim()) {
      return NextResponse.json(
        { success: false, error: "رمز الـ PIN السري غير صحيح" },
        { status: 401 }
      );
    }

    // Check User Active Status (Maestro is always immune)
    if (!user.isActive && user.username !== "maestro") {
      return NextResponse.json(
        { success: false, error: "تم تعطيل هذا الحساب من قِبل الإدارة العليا — يرجى مراجعة المسئول" },
        { status: 403 }
      );
    }

    // If System is Locked, ONLY Maestro (owner) can log in
    if (isLocked && user.username !== "maestro") {
      return NextResponse.json(
        {
          success: false,
          error: settings?.lockMessage || "تم إيقاف النظام مؤقتاً بواسطة المالك لأعمال الصيانة",
        },
        { status: 403 }
      );
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      branchId: user.branchId,
      branchName: user.branch?.name || null,
      branchCode: user.branch?.code || null,
      specialistId: user.specialistProfile?.id || null,
      chairNumber: user.specialistProfile?.chairNumber || null,
      permissions: user.permissions ? JSON.parse(user.permissions) : [],
    };

    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    console.error("Login error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
