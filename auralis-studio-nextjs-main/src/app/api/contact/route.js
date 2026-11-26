import { NextResponse } from "next/server";
import { validateContactForm } from "@/lib/validators";
import { connectDB } from "@/lib/mongodb";
import Contact from "@/models/Contact";

export async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const values = {
    name: String(body?.name ?? ""),
    email: String(body?.email ?? ""),
    message: String(body?.message ?? ""),
  };

  const errors = validateContactForm(values);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  try {
    await connectDB();
    await Contact.create(values);
  } catch (err) {
    console.error("Failed to save contact:", err);
    return NextResponse.json(
      { ok: false, error: "Could not save your message. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}