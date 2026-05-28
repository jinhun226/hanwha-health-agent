import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: widgets, error } = await supabase
      .from("widgets")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "deleted")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ widgets: widgets || [] });
  } catch (error) {
    console.error("Widgets GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { widget_id, updates } = body;

    const { data, error } = await supabase
      .from("widgets")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", widget_id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ widget: data });
  } catch (error) {
    console.error("Widgets PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
