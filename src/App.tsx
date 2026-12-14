import { useState, useEffect, useRef } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { CustomizationProvider } from './context/CustomizationContext';
import { api } from './services/api';
import { GlobalAnnouncementBanner } from './components/common/GlobalAnnouncementBanner';
import { Navbar } from './components/layout/Navbar';
import { Hero } from './components/sections/Hero';
import { About } from './components/sections/About';
import { Departments } from './components/sections/Departments';
import { Courses } from './components/sections/Courses';
import { MediaGallery } from './components/sections/MediaGallery';
import { DonationSection } from './components/sections/DonationSection';
import { Contact } from './components/sections/Contact';
import { Footer } from './components/layout/Footer';
import { RegistrationModal } from './components/sections/RegistrationModal';
import { CustomizationDrawer } from './components/customization/CustomizationDrawer';

export function AppContent() {
  const [registerOpen, setRegisterOpen] = useState(false);
  const [customizationOpen, setCustomizationOpen] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState<string | undefined>(undefined);

  const { isAmharic } = useLanguage();
  const lastTrackedViewRef = useRef<string | null>(null);

  useEffect(() => {
    const viewKey = `home:${isAmharic ? 'am' : 'en'}`;
    if (lastTrackedViewRef.current === viewKey) return;
    lastTrackedViewRef.current = viewKey;

    api.logAccess({
      action: 'page_view',
      path: window.location.pathname || '/',
      user: null,
      language: isAmharic ? 'am' : 'en'
    });
  }, [isAmharic]);

  const handleOpenRegister = (deptId?: string) => {
    setSelectedDeptId(deptId);
    setRegisterOpen(true);
  };

  const handleCloseRegister = () => {
    setRegisterOpen(false);
    setSelectedDeptId(undefined);
  };

  return (
    <div className="min-h-screen bg-[#081716] text-[#e2f1ee] flex flex-col selection:bg-amber-400 selection:text-black">
      {/* Global Parish Announcement Banner */}
      <GlobalAnnouncementBanner onOpenRegister={() => handleOpenRegister()} />

      {/* Sticky Navigation Bar */}
      <Navbar
        onOpenRegister={() => handleOpenRegister()}
        onOpenCustomization={() => setCustomizationOpen(true)}
      />

      {/* Main Liturgical Content Sections */}
      <main className="flex-1">
        <Hero onOpenRegister={() => handleOpenRegister()} />
        <About />
        <Departments onJoinDepartment={(deptId) => handleOpenRegister(deptId)} />
        <Courses onEnroll={() => handleOpenRegister()} />
        <MediaGallery />
        <DonationSection />
        <Contact />
      </main>

      {/* Parish Footer */}
      <Footer />

      {/* Interactive Modals & Drawers */}
      <RegistrationModal
        isOpen={registerOpen}
        onClose={handleCloseRegister}
        preselectedDeptId={selectedDeptId}
      />

      <CustomizationDrawer
        isOpen={customizationOpen}
        onClose={() => setCustomizationOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <CustomizationProvider>
        <AppContent />
      </CustomizationProvider>
    </LanguageProvider>
  );
}
