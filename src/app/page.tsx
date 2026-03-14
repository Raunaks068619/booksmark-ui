import { redirect } from 'next/navigation';
import LandingView from '@/components/landing/LandingView';
import { getServerSession } from '@/lib/server-api';

export default async function LandingPage() {
    const session = await getServerSession();

    if (session?.internalId) {
        redirect(session.onboarding_completed ? '/bookmarks' : '/onboarding');
    }

    return (
        <LandingView />
    );
}
