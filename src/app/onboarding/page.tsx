"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import StepperOnboarding from "@/components/onboarding/StepperOnboarding";

function OnboardingContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [userProfile, setUserProfile] = useState<{ name?: string; avatarUrl?: string }>({});
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
    const initialStep = parseInt(searchParams.get("step") || "1", 10) as 1 | 2 | 3;

    useEffect(() => {
        async function checkAuth() {
            try {
                const response = await fetch("/api/auth/session");
                const session = await response.json();

                if (!session?.internalId) {
                    router.push("/login");
                    return;
                }

                // If onboarding is already completed, go to bookmarks
                if (session.onboarding_completed) {
                    router.push("/bookmarks");
                    return;
                }

                setUserProfile({
                    name: session.user?.name || session.username,
                    avatarUrl: session.user?.avatar_url
                });
                setIsAuthorized(true);
            } catch (error) {
                console.error("Auth check failed:", error);
                router.push("/login");
            }
        }
        checkAuth();
    }, [router]);

    if (isAuthorized === null) {
        return (
            <div style={{
                display: "flex",
                height: "100vh",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "var(--color-background)",
            }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
        );
    }

    return <StepperOnboarding initialStep={initialStep} userProfile={userProfile} />;
}

export default function OnboardingPage() {
    return (
        <Suspense fallback={
            <div style={{
                display: "flex",
                height: "100vh",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "var(--color-background)",
            }}>
                <div className="spinner" style={{ width: 40, height: 40 }} />
            </div>
        }>
            <OnboardingContent />
        </Suspense>
    );
}
