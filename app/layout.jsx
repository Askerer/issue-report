import './globals.css';
import { Inter } from 'next/font/google';
import Link from 'next/link';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'Issue Reporting System',
    description: 'Report and track your field issues efficiently.',
};

export default function RootLayout({ children }) {
    return (
        <html lang="zh-TW">
            <body className={inter.className}>
                <nav className="navbar">
                    <div className="nav-container">
                        <div className="nav-logo">Issue Tracker</div>
                        <ul className="nav-links">
                            <li><Link href="/">Report Issue</Link></li>
                            <li><Link href="/dashboard">Dashboard</Link></li>
                        </ul>
                    </div>
                </nav>
                {children}
            </body>
        </html>
    );
}
