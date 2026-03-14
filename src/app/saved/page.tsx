import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { getUserBookmarks } from "@/lib/db/queries";
import BookmarkCard from "@/components/dashboard/BookmarkCard";

export const metadata = {
    title: "Saved Bookmarks",
};

export default async function SavedPage() {
    const session = await getSession();

    if (!session?.internalId) {
        redirect("/login");
    }

    const bookmarks = await getUserBookmarks(session.internalId);

    return (
        <main className="min-h-screen bg-black text-white p-6 md:p-12">
            <div className="max-w-7xl mx-auto">
                <header className="mb-12">
                    <h1 className="text-4xl font-bold mb-2">Saved</h1>
                    <p className="text-gray-400">
                        {bookmarks.length} {bookmarks.length === 1 ? "bookmark" : "bookmarks"} found.
                    </p>
                </header>

                {bookmarks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6">
                            <span className="text-3xl">🔖</span>
                        </div>
                        <h2 className="text-2xl font-semibold mb-2">No saved items yet</h2>
                        <p className="text-gray-500 max-w-sm">
                            Capture ideas from X using the extension to see them appear here.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {bookmarks.map((bookmark) => (
                            <BookmarkCard
                                key={bookmark.id}
                                authorName={bookmark.author_name || "User"}
                                authorHandle={bookmark.author_username || "unknown"}
                                authorAvatarUrl={bookmark.author_avatar_url}
                                content={bookmark.content || ""}
                                summary={bookmark.summary}
                                takeaways={bookmark.tags as string[]} // Using tags as takeaways for now
                                tweetId={bookmark.tweet_id}
                                displayMode="summary"
                            />
                        ))}
                    </div>
                )}
            </div>
        </main>
    );
}
