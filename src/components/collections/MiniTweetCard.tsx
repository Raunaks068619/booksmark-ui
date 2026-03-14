'use client';

import { cn } from '@/lib/utils';

interface MiniTweetCardProps {
    bookmark: any;
}

export default function MiniTweetCard({ bookmark }: MiniTweetCardProps) {
    return (
        <div
            className="saas-card p-4 flex flex-col gap-2 min-w-[280px] max-w-[280px] shrink-0 hover:border-gray-200 cursor-pointer transition-colors"
            onClick={() => window.location.href = `/tweet/${bookmark.tweet_id}`}
        >
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gray-100 overflow-hidden shrink-0">
                    {bookmark.author_avatar_url ? (
                        <img src={bookmark.author_avatar_url} alt={bookmark.author_name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400 font-bold bg-gray-50">
                            {bookmark.author_name?.[0]}
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-1 min-w-0">
                    <span className="font-bold text-xs text-gray-900 leading-tight truncate">
                        @{bookmark.author_username}
                    </span>
                </div>
            </div>

            <div className="text-xs leading-relaxed text-gray-600 line-clamp-2">
                {bookmark.content}
            </div>
        </div>
    );
}
