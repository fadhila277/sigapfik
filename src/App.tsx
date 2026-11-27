import React from 'react';
import { WebPortalShell } from './components/layout/WebPortalShell';
import { AccountView } from './components/views/AccountView';
import { AdminHomeView } from './components/views/AdminHomeView';
import { AdminSettingsView } from './components/views/AdminSettingsView';
import { AuthView } from './components/views/AuthView';
import { FacilityBookingView } from './components/views/FacilityBookingView';
import { LeadershipHomeView } from './components/views/LeadershipHomeView';
import { NotificationsView } from './components/views/NotificationsView';
import { ServiceCatalogAndFormView } from './components/views/ServiceCatalogAndFormView';
import { StudentHomeView } from './components/views/StudentHomeView';
import { TicketDetailView } from './components/views/TicketDetailView';
import { TicketsListView } from './components/views/TicketsListView';
import { SigapProvider, useSigap } from './context/SigapContext';

const PortalContent: React.FC = () => {
  const { currentUser, activeTab, selectedTicketId, toast } = useSigap();

  if (!currentUser) {
    return (
      <div className="relative min-h-dvh">
        <AuthView />
        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-xl bg-slate-900 text-white px-5 py-3 text-xs font-semibold shadow-xl">
            {toast.text}
          </div>
        )}
      </div>
    );
  }

  return (
    <WebPortalShell>
      {selectedTicketId ? (
        <TicketDetailView />
      ) : activeTab === 'home' ? (
        currentUser.role === 'admin' ? (
          <AdminHomeView />
        ) : currentUser.role === 'pimpinan' ? (
          <LeadershipHomeView />
        ) : (
          <StudentHomeView />
        )
      ) : activeTab === 'services' ? (
        <ServiceCatalogAndFormView />
      ) : activeTab === 'facility' ? (
        <FacilityBookingView />
      ) : activeTab === 'tickets' ? (
        <TicketsListView />
      ) : activeTab === 'notifications' ? (
        <NotificationsView />
      ) : activeTab === 'settings' ? (
        <AdminSettingsView />
      ) : (
        <AccountView />
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-20 lg:bottom-6 right-4 lg:right-8 left-4 lg:left-auto z-50 flex justify-center lg:justify-end">
          <div
            className={`rounded-xl px-4 py-3 text-xs font-semibold shadow-xl text-white max-w-md ${
              toast.tone === 'error'
                ? 'bg-red-700'
                : toast.tone === 'info'
                ? 'bg-slate-900'
                : 'bg-orange-600'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}
    </WebPortalShell>
  );
};

export default function App() {
  return (
    <SigapProvider>
      <PortalContent />
    </SigapProvider>
  );
}
