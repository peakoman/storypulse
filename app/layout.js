import './globals.css';
import Navigation from '../components/Navigation';

export const metadata = {
  title: 'StoryPulse — Follow Stories, Not Just Headlines',
  description: 'Track developing news stories with AI-powered timelines. Never lose track of the stories that matter to you.',
  openGraph: {
    title: 'StoryPulse',
    description: 'Track developing news stories with AI-powered timelines.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <Navigation />
        {/* Offset for top nav on desktop, bottom nav on mobile */}
        <main className="md:pt-14 pb-20 md:pb-6 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
