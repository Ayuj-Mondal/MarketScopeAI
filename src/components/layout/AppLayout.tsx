import React from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { ToastContainer } from '../common/ToastContainer';

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg-main text-text-primary">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar />
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
        <footer className="px-4 sm:px-6 pb-6 max-w-[1440px] w-full mx-auto">
          <DisclaimerBanner compact />
        </footer>
      </div>
      <ToastContainer />
    </div>
  );
}
