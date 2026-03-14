// Search Suggestions for Onboarding Step 3 Demo
export const MOCK_SEARCH_SUGGESTIONS: string[] = [
    "How to invest in high-growth companies?",
    "What are the best productivity techniques?",
    "How to start a SaaS business?",
    "What is deep work and how to practice it?",
    "How to build a personal brand on X?",
];

import { Zap, TrendingUp, Brain, PenTool, Folder } from 'lucide-react';
import React from 'react';

// Bookmark type for API responses
export interface Bookmark {
    id: string;
    tweet_id: string;
    content: string;
    author_id: string;
    author_username: string;
    author_name: string;
    author_avatar_url: string | null;
    summary?: string;
    tags?: string[];
    tweet_created_at: string;
}

// Insight card for onboarding display
export interface InsightCard {
    authorName: string;
    authorHandle: string;
    authorAvatarUrl?: string | null;
    content: string;
    summary: string;
}

// Collection Design Constants
export const COLLECTION_DESIGNS = [
    { icon: "zap", color: "#7C3AED" },         // Tech & SaaS (Purple)
    { icon: "trending-up", color: "#10B981" }, // Investing (Green)
    { icon: "brain", color: "#F59E0B" },       // Philosophy (Amber)
    { icon: "pen-tool", color: "#3B82F6" },    // Writing (Blue)
    { icon: "zap", color: "#EF4444" },         // Productivity (Red)
];

export const getCollectionDesign = (name: string, index: number) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('tech') || lowerName.includes('saas') || lowerName.includes('crypto')) return COLLECTION_DESIGNS[0];
    if (lowerName.includes('invest') || lowerName.includes('money') || lowerName.includes('finance')) return COLLECTION_DESIGNS[1];
    if (lowerName.includes('phi') || lowerName.includes('think') || lowerName.includes('mind')) return COLLECTION_DESIGNS[2];
    if (lowerName.includes('writ') || lowerName.includes('content') || lowerName.includes('blog')) return COLLECTION_DESIGNS[3];
    if (lowerName.includes('prod') || lowerName.includes('time') || lowerName.includes('work')) return COLLECTION_DESIGNS[4];

    return COLLECTION_DESIGNS[index % COLLECTION_DESIGNS.length];
};

export const COLLECTION_ICON_MAP: Record<string, React.ElementType> = {
    "zap": Zap,
    "trending-up": TrendingUp,
    "brain": Brain,
    "pen-tool": PenTool,
    "folder": Folder,
};

// Mock Explore Content
export interface MockExploreItem {
    id: string;
    type: "collection" | "post";
    title: string;
    description: string;
    author: string;
    bookmarks: number;
    saves: number;
}

export const MOCK_EXPLORE_ITEMS: MockExploreItem[] = [
    {
        id: "explore_1",
        type: "collection",
        title: "Startup Wisdom from YC Founders",
        description: "Curated insights from Y Combinator alumni on building and scaling startups",
        author: "Sarah Chen",
        bookmarks: 47,
        saves: 1200,
    },
    {
        id: "explore_2",
        type: "collection",
        title: "AI & Machine Learning Breakthroughs",
        description: "Latest developments and tutorials in artificial intelligence",
        author: "Alex Kumar",
        bookmarks: 52,
        saves: 2100,
    },
    {
        id: "explore_3",
        type: "post",
        title: "The Power of Compounding Effects",
        description: "Most bookmarked post this week—why small consistent wins matter more than big leaps",
        author: "James Clear",
        bookmarks: 3400,
        saves: 890,
    },
];
