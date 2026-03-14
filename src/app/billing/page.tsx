import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { db } from "@/lib/db";
import { bookmarks } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import BillingClient from "./BillingClient";

export default async function BillingPage() {
  const session = await getSession();

  if (!session?.internalId) {
    redirect("/login");
  }

  const [bookmarkStats] = await db
    .select({ total: count() })
    .from(bookmarks)
    .where(eq(bookmarks.user_id, session.internalId));

  const bookmarkCount = bookmarkStats?.total ?? 0;

  return (
    <DashboardLayout>
      <BillingClient bookmarkCount={bookmarkCount} />
    </DashboardLayout>
  );
}
