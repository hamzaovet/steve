import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let settings = await prisma.systemSettings.findFirst();
    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: {
          id: "default-settings",
          salonNameAr: "صالون ستيف للرجال VIP - حدائق القبة",
          salonNameEn: "STEVE GENTLEMEN'S STUDIO",
          logoUrl: "/steve-logo.jpg",
          hadayekPhone: "01229922695",
          nasrCityPhone: "01229922695",
          hotline: "01229922695",
          whatsappNumber: "01229922695",
          facebookUrl: "https://share.google/CeYUvky5zfB5kXfpb",
          instagramUrl: "",
          defaultOpenHour: "01:00 PM",
          defaultCloseHour: "01:00 AM",
          weeklyDayOff: "MONDAY",
          isDayOffEnabled: true,
          dayOffMessage:
            "عفواً، صالون ستيف في عطلة أسبوعية يوم الإثنين — نستقبلكم من الثلاثاء إلى الأحد (1 ظهراً - 1 صباحاً) ✂️",
          receiptFooterNotes:
            "شكراً لزيارتكم صالون ستيف للرجال VIP • 2 شارع أحمد عيسى، دير الملاك، حدائق القبة ✂️",
        },
      });
    }
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const settings = await prisma.systemSettings.upsert({
      where: { id: "default-settings" },
      update: {
        ...(body.salonNameAr && { salonNameAr: body.salonNameAr }),
        ...(body.salonNameEn && { salonNameEn: body.salonNameEn }),
        ...(body.logoUrl && { logoUrl: body.logoUrl }),
        ...(body.systemLocked !== undefined && { systemLocked: Boolean(body.systemLocked) }),
        ...(body.lockMessage !== undefined && { lockMessage: body.lockMessage }),
        ...(body.hadayekPhone && { hadayekPhone: body.hadayekPhone }),
        ...(body.nasrCityPhone && { nasrCityPhone: body.nasrCityPhone }),
        ...(body.hotline && { hotline: body.hotline }),
        ...(body.whatsappNumber && { whatsappNumber: body.whatsappNumber }),
        ...(body.facebookUrl !== undefined && { facebookUrl: body.facebookUrl }),
        ...(body.instagramUrl !== undefined && { instagramUrl: body.instagramUrl }),
        ...(body.defaultOpenHour && { defaultOpenHour: body.defaultOpenHour }),
        ...(body.defaultCloseHour && { defaultCloseHour: body.defaultCloseHour }),
        ...(body.weeklyDayOff && { weeklyDayOff: body.weeklyDayOff }),
        ...(body.isDayOffEnabled !== undefined && { isDayOffEnabled: Boolean(body.isDayOffEnabled) }),
        ...(body.dayOffMessage && { dayOffMessage: body.dayOffMessage }),
        ...(body.bookingSlotInterval && { bookingSlotInterval: Number(body.bookingSlotInterval) }),
        ...(body.reminderMinutesBefore && { reminderMinutesBefore: Number(body.reminderMinutesBefore) }),
        ...(body.receiptFooterNotes && { receiptFooterNotes: body.receiptFooterNotes }),
      },
      create: {
        id: "default-settings",
        salonNameAr: body.salonNameAr || "صالون ستيف للرجال VIP - حدائق القبة",
        salonNameEn: body.salonNameEn || "STEVE GENTLEMEN'S STUDIO",
        logoUrl: body.logoUrl || "/steve-logo.jpg",
        systemLocked: Boolean(body.systemLocked),
        lockMessage: body.lockMessage || "النظام مغلق مؤقتاً لأعمال الصيانة والتطوير الدوري.",
        weeklyDayOff: body.weeklyDayOff || "MONDAY",
        isDayOffEnabled: body.isDayOffEnabled !== undefined ? Boolean(body.isDayOffEnabled) : true,
        dayOffMessage:
          body.dayOffMessage ||
          "عفواً، صالون ستيف في عطلة أسبوعية يوم الإثنين — نستقبلكم من الثلاثاء إلى الأحد (1 ظهراً - 1 صباحاً) ✂️",
        hotline: body.hotline || "01229922695",
        hadayekPhone: body.hadayekPhone || "01229922695",
        nasrCityPhone: body.nasrCityPhone || "01229922695",
        whatsappNumber: body.whatsappNumber || "01229922695",
        facebookUrl: body.facebookUrl || "https://share.google/CeYUvky5zfB5kXfpb",
        instagramUrl: body.instagramUrl || "",
        defaultOpenHour: body.defaultOpenHour || "01:00 PM",
        defaultCloseHour: body.defaultCloseHour || "01:00 AM",
      },
    });

    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
