import Link from 'next/link';
import { getServerSession } from '@/lib/server-api';

export default async function Header() {
    const session = await getServerSession();

    return (
        <header className="flex justify-between items-center mb-12 max-w-4xl mx-auto w-full">
            <div className="flex items-center gap-8">
                <Link href="/home" className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    Booksmark
                </Link>
                <nav className="flex gap-6 text-sm font-medium text-gray-400">
                    <Link href="/home" className="hover:text-white transition-colors">Home</Link>
                    <Link href="/profile" className="hover:text-white transition-colors">Profile</Link>
                </nav>
            </div>

            <div className="flex items-center gap-4">
                {session?.username && (
                    <span className="text-sm text-gray-500">
                        @{session.username}
                    </span>
                )}
                <form action="/api/auth/logout" method="POST">
                    <button
                        type="submit"
                        className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        Sign out
                    </button>
                </form>
            </div>
        </header>
    );
}
