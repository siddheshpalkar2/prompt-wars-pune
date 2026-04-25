import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/hooks/useAuth';

export const metadata: Metadata = {
  title: 'Learning Companion — AI-Powered Adaptive Learning',
  description:
    'Learn smarter with AI-powered personalized education. Adaptive explanations, quizzes, flashcards, and progress tracking tailored to your level.',
  keywords: 'AI learning, adaptive education, quiz generator, personalized learning, AI tutor',
  openGraph: {
    title: 'Learning Companion',
    description: 'Your AI-powered adaptive learning companion',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
