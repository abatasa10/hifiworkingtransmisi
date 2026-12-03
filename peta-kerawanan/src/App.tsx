import React, { useState } from 'react';
import { Header, ActiveView } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { NationalMapView } from './components/views/NationalMapView';
import { JamaliSystemView } from './components/views/JamaliSystemView';
import { SLD500kVView } from './components/views/SLD500kVView';
import { UPBView } from './components/views/UPBView';
import { SubsystemView } from './components/views/SubsystemView';
import { SubsystemSLDView } from './components/views/SubsystemSLDView';
import { IBTListView } from './components/views/IBTListView';
import { ReportView } from './components/views/ReportView';
import { SystemRiskModal } from './components/views/SystemRiskModal';
import { IntroducingModal } from './components/views/IntroducingModal';
import { UploadSLDView } from './components/views/UploadSLDView';
import { ServerSLDView } from './components/views/ServerSLDView';

export const App: React.FC = () => {
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialViewParam = urlParams?.get('view') as ActiveView | null;
  const initialSubParam = urlParams?.get('sub');

  // Navigation State (starts at 'national' or deep-linked SLD view)
  const [currentView, setCurrentView] = useState<ActiveView>(initialViewParam || 'national');
  const [selectedUpbId, setSelectedUpbId] = useState<string>('upb-jabar');
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<string>(initialSubParam || 'sub-bogor');
  const [selectedRiskId, setSelectedRiskId] = useState<number | undefined>(7); // Default to Risk #7
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [isIntroOpen, setIsIntroOpen] = useState(() => {
    try {
      return localStorage.getItem('mantaps_intro_peta_risiko_v1') !== '1';
    } catch {
      return true;
    }
  });

  const handleCloseIntro = () => {
    setIsIntroOpen(false);
    try {
      localStorage.setItem('mantaps_intro_peta_risiko_v1', '1');
    } catch {
      // ignore storage errors
    }
  };

  const [jamaliMode, setJamaliMode] = useState<'maps' | 'list-kerawanan'>('maps');

  // Drill-down Handlers
  const handleSelectSystem = (systemId: string) => {
    if (systemId === 'jamali') {
      setJamaliMode('maps');
      setCurrentView('jamali-system');
    }
  };

  const handleSelectUPB = (upbId: string) => {
    setSelectedUpbId(upbId);
    setCurrentView('upb-view');
  };

  const handleSelectSubsystem = (subId: string) => {
    setSelectedSubsystemId(subId);
    setCurrentView('subsystem-sld');
  };

  const handleSelectIBT = (ibtId: string) => {
    // Navigate to SLD 500 kV
    setCurrentView('sld-500kv');
  };

  const handleSelectRiskFromModal = (riskId: number) => {
    setSelectedRiskId(riskId);
    setCurrentView('sld-500kv');
  };

  return (
    <div className="w-full h-screen flex bg-[#f4f7fa] text-slate-800 overflow-hidden font-sans antialiased select-none">
      {/* Power Inspect Left Slim Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenSystemRiskSummary={() => setIsRiskModalOpen(true)}
      />

      {/* Main Column: Header + View Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Universal Enterprise Header */}
        <Header
          currentView={currentView}
          onNavigate={setCurrentView}
          onOpenSystemRiskSummary={() => setIsRiskModalOpen(true)}
          onOpenIntroducing={() => setIsIntroOpen(true)}
        />

        {/* Main View Container */}
        <main className="flex-1 flex flex-col w-full h-full overflow-hidden relative bg-[#f4f7fa]">
        {currentView === 'national' && (
          <NationalMapView
            onSelectSystem={handleSelectSystem}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'jamali-system' && (
          <JamaliSystemView
            onSelectUPB={handleSelectUPB}
            onNavigate={setCurrentView}
            canvasMode={jamaliMode}
            onCanvasModeChange={setJamaliMode}
            onSelectRisk={handleSelectRiskFromModal}
          />
        )}

        {currentView === 'sld-500kv' && (
          <SLD500kVView
            onNavigate={setCurrentView}
            initialSelectedRiskId={selectedRiskId}
            onNavigateToMaps={() => {
              setJamaliMode('maps');
              setCurrentView('jamali-system');
            }}
            onNavigateToListKerawanan={() => {
              setJamaliMode('list-kerawanan');
              setCurrentView('jamali-system');
            }}
          />
        )}

        {currentView === 'upb-view' && (
          <UPBView
            selectedUpbId={selectedUpbId}
            onSelectSubsystem={handleSelectSubsystem}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'subsystem-view' && (
          <SubsystemView
            onNavigate={setCurrentView}
            onSelectSubsystem={handleSelectSubsystem}
          />
        )}

        {currentView === 'subsystem-sld' && (
          <SubsystemSLDView
            selectedSubsystemId={selectedSubsystemId}
            onNavigate={setCurrentView}
          />
        )}

        {currentView === 'ibt-view' && (
          <IBTListView
            onNavigate={setCurrentView}
            onSelectIBT={handleSelectIBT}
          />
        )}

        {currentView === 'report-view' && (
          <ReportView onNavigate={setCurrentView} />
        )}

        {currentView === 'upload-sld' && (
          <UploadSLDView
            onNavigate={setCurrentView}
            onSelectSubsystem={handleSelectSubsystem}
          />
        )}

        {currentView === 'sld-server-mode' && (
          <ServerSLDView onBack={() => setCurrentView('upload-sld')} />
        )}
      </main>
      </div>

      {/* Global System Risk Summary Modal */}
      <SystemRiskModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        onSelectRisk={handleSelectRiskFromModal}
      />

      {/* Introducing New Features Modal */}
      <IntroducingModal
        isOpen={isIntroOpen}
        onClose={handleCloseIntro}
      />
    </div>
  );
};

export default App;
