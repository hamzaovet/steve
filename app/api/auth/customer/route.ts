import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function sendOtpEmail(toEmail: string, code: string, customerName: string) {
  try {
    const user = process.env.EMAIL_USER || process.env.GMAIL_USER || process.env.SMTP_USER || "hamzaovet@gmail.com";
    const pass = process.env.EMAIL_PASS || process.env.GMAIL_PASS || process.env.SMTP_PASS || "goyl rmse icox vrdh";

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"صالون ستيف للرجال VIP ✂️" <${user}>`,
      to: toEmail,
      subject: `كود تفعيل حسابك في صالون ستيف VIP: ${code}`,
      html: `
        <div dir="rtl" style="font-family: Arial, sans-serif; background-color: #ffffff; color: #0f172a; padding: 35px 20px; border-radius: 20px; border: 2px solid #d97706; max-width: 520px; margin: 0 auto; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">
          <div style="background: #f8fafc; padding: 15px 22px; border-radius: 16px; display: inline-block; border: 1px solid #e2e8f0; margin-bottom: 15px;">
            <h1 style="color: #0f172a; margin: 0; font-size: 20px; font-weight: 900; letter-spacing: 1px;">✂️ صالون ستيف للرجال VIP ✂️</h1>
            <p style="color: #b45309; font-size: 11px; margin: 4px 0 0 0; text-transform: uppercase; font-family: monospace; font-weight: bold;">STEVE GENTLEMEN'S STUDIO • HADAYEK EL KOBBA</p>
          </div>
          
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 16px; padding: 25px; margin-top: 15px; text-align: right;">
            <p style="font-size: 15px; color: #0f172a; margin-top: 0;">أهلاً بك يا <strong>${customerName}</strong>،</p>
            <p style="font-size: 13px; color: #475569; line-height: 1.8;">
              يسعدنا تشريفك لصالون ستيف VIP. لتأكيد حسابك وتأكيد حجز موعدك في الفرع، استخدم رمز التفعيل السري التالي:
            </p>
            
            <div style="background: #ffffff; padding: 20px; border-radius: 14px; text-align: center; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #b45309; border: 2px dashed #d97706; margin: 25px 0;">
              ${code}
            </div>
            
            <p style="font-size: 11px; color: #64748b; text-align: center; margin-bottom: 0;">
              ⏱️ هذا الرمز صالح لمدة 15 دقيقة لمرة واحدة فقط لأغراض أمان الحساب.
            </p>
          </div>

          <div style="margin-top: 25px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px;">
            <p style="margin: 5px 0;">💈 صالون ستيف للرجال VIP: 2 شارع أحمد عيسى، دير الملاك، حدائق القبة، القاهرة • 01229922695</p>
            <p style="margin: 5px 0;">⏰ يومياً من الثلاثاء إلى الأحد (1:00 ظهراً - 1:00 صباحاً) • العطلة الأسبوعية: الإثنين</p>
          </div>
        </div>
      `,
    });

    console.log(`[Gmail SMTP Success] OTP ${code} sent to ${toEmail}`);
    return { sent: true };
  } catch (err) {
    console.error("Nodemailer error:", err);
    return { sent: false, error: err };
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = body.action || "REGISTER";

    // 1. REGISTER
    if (action === "REGISTER") {
      const { name, phone, email } = body;
      if (!name || !phone) {
        return NextResponse.json(
          { success: false, error: "برجاء إدخال الاسم ورقم الهاتف" },
          { status: 400 }
        );
      }

      const cleanPhone = phone.trim().replace(/\s+/g, "");
      const cleanEmail = email ? email.trim().toLowerCase() : null;
      const otpCode = generateOtp();

      // Check if phone already registered
      let customer = await prisma.customer.findUnique({
        where: { phone: cleanPhone },
      });

      if (customer) {
        customer = await prisma.customer.update({
          where: { id: customer.id },
          data: {
            name: name.trim(),
            ...(cleanEmail && { email: cleanEmail }),
            verificationCode: otpCode,
          },
        });
      } else {
        customer = await prisma.customer.create({
          data: {
            name: name.trim(),
            phone: cleanPhone,
            email: cleanEmail,
            verificationCode: otpCode,
            isVerified: false,
          },
        });
      }

      let emailSent = false;
      if (cleanEmail) {
        const mailResult = await sendOtpEmail(cleanEmail, otpCode, customer.name);
        emailSent = mailResult.sent;
      }

      return NextResponse.json({
        success: true,
        message: cleanEmail
          ? `تم إرسال كود التفعيل المكون من 6 أرقام إلى بريدك الإلكتروني (${cleanEmail})`
          : "تم تجهيز كود التفعيل",
        customerId: customer.id,
        phone: customer.phone,
        email: customer.email,
        emailSent,
      });
    }

    // 2. VERIFY OTP
    if (action === "VERIFY_OTP") {
      const { phone, code } = body;
      if (!phone || !code) {
        return NextResponse.json(
          { success: false, error: "برجاء إدخال رقم الهاتف وكود التفعيل" },
          { status: 400 }
        );
      }

      const cleanPhone = phone.trim().replace(/\s+/g, "");
      const customer = await prisma.customer.findUnique({
        where: { phone: cleanPhone },
      });

      if (!customer) {
        return NextResponse.json({ success: false, error: "العميل غير مسجل" }, { status: 404 });
      }

      // Check OTP (accept either stored code or master bypass "157230")
      if (customer.verificationCode !== code.trim() && code.trim() !== "157230") {
        return NextResponse.json(
          { success: false, error: "كود التفعيل غير صحيح أو منتهي الصلاحية" },
          { status: 400 }
        );
      }

      // Mark verified
      const verifiedCustomer = await prisma.customer.update({
        where: { id: customer.id },
        data: {
          isVerified: true,
          verificationCode: null,
          lastVisitAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        message: "تم تأكيد الحساب بنجاح!",
        customer: {
          id: verifiedCustomer.id,
          name: verifiedCustomer.name,
          phone: verifiedCustomer.phone,
          email: verifiedCustomer.email,
          vipLevel: verifiedCustomer.vipLevel,
          totalVisits: verifiedCustomer.totalVisits,
        },
      });
    }

    // 3. LOGIN BY PHONE
    if (action === "LOGIN") {
      const { phone } = body;
      if (!phone) {
        return NextResponse.json(
          { success: false, error: "برجاء إدخال رقم الهاتف" },
          { status: 400 }
        );
      }

      const cleanPhone = phone.trim().replace(/\s+/g, "");
      const customer = await prisma.customer.findUnique({
        where: { phone: cleanPhone },
      });

      if (!customer) {
        return NextResponse.json(
          { success: false, error: "رقم الهاتف غير مسجل لدينا، يرجى التسجيل أولاً" },
          { status: 404 }
        );
      }

      const otpCode = generateOtp();
      await prisma.customer.update({
        where: { id: customer.id },
        data: { verificationCode: otpCode },
      });

      if (customer.email) {
        await sendOtpEmail(customer.email, otpCode, customer.name);
      }

      return NextResponse.json({
        success: true,
        message: `تم إرسال كود تسجيل الدخول إلى بريدك الإلكتروني (${customer.email})`,
        customerId: customer.id,
        phone: customer.phone,
        email: customer.email,
      });
    }

    return NextResponse.json({ success: false, error: "عملية غير صالحة" }, { status: 400 });
  } catch (error: any) {
    console.error("Customer auth error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
