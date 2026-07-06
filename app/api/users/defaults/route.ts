import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRole = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(req: Request) {
  if (!supabaseUrl || !supabaseServiceRole) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 500 },
    );
  }

  const body = await req.json();
  const { userId, businessName, senderEmail } = body;
  if (!userId)
    return NextResponse.json({ error: "userId required" }, { status: 400 });

  const supabase = createClient(supabaseUrl, supabaseServiceRole);

  const defaults = [
    {
      offset_days: -3,
      tone: "friendly",
      subject_template: "Upcoming invoice due on {{due_date}}",
      body_template:
        "Hi {{client_name}},\n\nJust a friendly reminder that an invoice for {{amount}} is due on {{due_date}}.\n\nThanks,\n{{business_name}}",
    },
    {
      offset_days: 7,
      tone: "firm",
      subject_template: "Invoice overdue — payment requested",
      body_template:
        "Hi {{client_name}},\n\nOur records show the invoice for {{amount}} was due on {{due_date}} and is now overdue. Please arrange payment.\n\nThanks,\n{{business_name}}",
    },
    {
      offset_days: 14,
      tone: "final_notice",
      subject_template: "Final notice: unpaid invoice",
      body_template:
        "Hi {{client_name}},\n\nThis is a final notice. The invoice for {{amount}} due on {{due_date}} remains unpaid. Please pay immediately to avoid further action.\n\nRegards,\n{{business_name}}",
    },
  ];

  const inserts = defaults.map((d) => ({ ...d, user_id: userId }));

  const { error } = await supabase.from("reminder_rules").insert(inserts);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Optionally update user's business_name and sender_email
  await supabase
    .from("users")
    .update({
      business_name: businessName || null,
      sender_email: senderEmail || null,
    })
    .eq("id", userId);

  return NextResponse.json({ ok: true });
}
