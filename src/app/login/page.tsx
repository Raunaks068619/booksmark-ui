import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import LoginClient from '@/components/LoginClient';
import { getServerSession } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
    const session = await getServerSession();

    if (session?.internalId) {
        redirect(session.onboarding_completed ? '/bookmarks' : '/onboarding');
    }

    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Loading...</div>}>
            <LoginClient />
        </Suspense>
    );
}
