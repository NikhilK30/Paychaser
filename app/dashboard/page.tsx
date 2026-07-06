import { redirect } from "next/navigation";
import { getServerSupabaseClient } from "../../lib/supabaseServer";
import React from "react";

export default async function DashboardPage() {
  const supabase = getServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const user = session?.user;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl mb-4">Dashboard</h1>
      <p>Welcome back, {user?.email}</p>
      <p className="mt-4">
        This route is protected — only visible when signed in.
      </p>
      {/* Placeholder: invoice form and list will go here in next steps */}
    </div>
  );
}
