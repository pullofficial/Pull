import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Please sign in to download your data." }, { status: 401 });
  }

  // Every query uses the member's session and existing RLS policies.
  // Never use a service-role key for a member-requested export.
  const [profile, preferences, sentLikes, receivedLikes, blocksMade, blocksReceived, reports, sentMessages, receivedMessages] = await Promise.all([
    supabase.from("profiles").select("id,display_name,bio,intention,interests,visibility,age_declared_at,created_at,updated_at").eq("id", user.id).maybeSingle(),
    supabase.from("member_preferences").select("location_detail,product_updates,show_online_status,updated_at").eq("user_id", user.id).maybeSingle(),
    supabase.from("likes").select("id,actor_id,target_id,created_at").eq("actor_id", user.id),
    supabase.from("likes").select("id,actor_id,target_id,created_at").eq("target_id", user.id),
    supabase.from("blocks").select("blocker_id,blocked_id,created_at").eq("blocker_id", user.id),
    supabase.from("blocks").select("blocker_id,blocked_id,created_at").eq("blocked_id", user.id),
    supabase.from("reports").select("id,reported_id,category,details,status,created_at").eq("reporter_id", user.id),
    supabase.from("messages").select("id,sender_id,recipient_id,body,created_at").eq("sender_id", user.id),
    supabase.from("messages").select("id,sender_id,recipient_id,body,created_at").eq("recipient_id", user.id)
  ]);

  const results = [profile, preferences, sentLikes, receivedLikes, blocksMade, blocksReceived, reports, sentMessages, receivedMessages];
  const failed = results.find((result) => result.error);
  if (failed?.error) {
    return NextResponse.json({ error: "Your export could not be prepared. Please try again later." }, { status: 500 });
  }

  const exportedAt = new Date().toISOString();
  const payload = {
    product: "Pull",
    exported_at: exportedAt,
    account: { id: user.id, email: user.email ?? null, created_at: user.created_at ?? null },
    profile: profile.data,
    preferences: preferences.data,
    likes: { sent: sentLikes.data, received: receivedLikes.data },
    blocks: { created_by_you: blocksMade.data, created_by_others: blocksReceived.data },
    reports_submitted: reports.data,
    messages: { sent: sentMessages.data, received: receivedMessages.data },
    note: "This export includes data available to your signed-in account under current access policies. It may not include records held in backups, security logs, or other systems."
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="pull-data-export-${user.id}.json"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
