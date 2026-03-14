'use client';

import { useEffect, useState } from 'react';

export default function AutoOrganize() {
    const [hasOrganized, setHasOrganized] = useState(false);

    useEffect(() => {
        const organizeBookmarks = async () => {
            // Check if we've already organized in this session
            if (hasOrganized || sessionStorage.getItem('bookmarks_organized')) {
                return;
            }

            try {
                console.log('[Dashboard] Auto-organizing bookmarks...');
                const response = await fetch('/api/bookmarks/organize', {
                    method: 'POST',
                });

                if (response.ok) {
                    const data = await response.json();
                    console.log('[Dashboard] Organization complete:', data.message);
                    sessionStorage.setItem('bookmarks_organized', 'true');
                    setHasOrganized(true);
                    // Refresh the page to show new collections
                    window.location.reload();
                }
            } catch (error) {
                console.error('[Dashboard] Organization failed:', error);
            }
        };

        organizeBookmarks();
    }, [hasOrganized]);

    return null; // This component has no UI
}
