import { BottomNavigation } from '@/components/BottomNavigation';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
  return (
    <div className="min-h-[100dvh] bg-background max-w-screen-xl mx-auto">
      <main className="pb-[4.5rem] sm:pb-20">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
};
