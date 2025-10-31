import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './Header';
import TeacherSidebar from './TeacherSidebar';
import { useUIStore } from '@/store/uiStore';

interface LayoutProps {
  children: React.ReactNode;
}

const TeacherLayout: React.FC<LayoutProps> = ({ children }) => {
  const { isSidebarCollapsed, isSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="flex h-screen bg-[var(--color-background)]">
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={toggleSidebar}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <TeacherSidebar />
      <div
        className={`flex flex-col flex-1 transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'lg:ml-32' : 'lg:ml-80'
        }`}
      >
        <Header />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col min-h-0">
          <div className="max-w-screen-2xl mx-auto w-full flex-grow flex flex-col">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;