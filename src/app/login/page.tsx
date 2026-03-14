import { Suspense } from 'react';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import LoginClient from '@/components/LoginClient';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
    const session = await getSession();

    if (session?.internalId) {
        const user = await db.query.users.findFirst({
            where: eq(users.id, session.internalId)
        });

        if (user?.onboarding_completed) {
            redirect('/bookmarks');
        } else {
            redirect('/onboarding');
        }
    }

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>}>
            <LoginClient />
        </Suspense>
    );
}
