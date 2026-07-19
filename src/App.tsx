/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomeDashboard } from './components/HomeDashboard';
import { AvatarEditor } from './components/AvatarEditor';
import { Marketplace } from './components/Marketplace';
import { Experiences } from './components/Experiences';
import { GroupsList } from './components/GroupsList';
import { FriendsPage } from './components/FriendsPage';
import { MessagesPage } from './components/MessagesPage';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';
import { ActivityLogs } from './components/ActivityLogs';
import { InventoryShelf } from './components/InventoryShelf';
import { OAuthLogin } from './components/OAuthLogin';

const MainLayout: React.FC = () => {
  const { user, activeTab } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // If user is not logged in, show the beautiful login screen directly
  if (!user) {
    return <OAuthLogin />;
  }

  // Active view tab switcher router
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeDashboard />;
      case 'profile':
        return <ProfilePage />;
      case 'messages':
        return <MessagesPage />;
      case 'friends':
        return <FriendsPage />;
      case 'avatar':
        return <AvatarEditor />;
      case 'inventory':
        return <InventoryShelf />;
      case 'experiences':
        return <Experiences />;
      case 'marketplace':
        return <Marketplace />;
      case 'groups':
        return <GroupsList />;
      case 'logs':
        return <ActivityLogs />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomeDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-300">
      {/* Responsive Top Bar header */}
      <Header 
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        isSidebarOpen={isSidebarOpen} 
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Responsive Side Bar navigation */}
        <Sidebar 
          isOpen={isSidebarOpen} 
          onClose={() => setIsSidebarOpen(false)} 
        />

        {/* Dynamic Main view window contents */}
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
