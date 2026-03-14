import { Suspense } from 'react';
import LoginClient from '@/components/LoginClient';
import { getSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import LandingView from '@/components/landing/LandingView';

export default async function LandingPage() {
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
        <LandingView />
    );
}
