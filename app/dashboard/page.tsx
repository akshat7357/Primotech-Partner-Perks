"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Dashboard } from "@/components/Dashboard";
import { QRCodeList } from "@/components/QRCodeList";
import { PosterScreenshots } from "@/components/PosterScreenshots";
import { ScannedPosters } from "@/components/ScannedPosters";
import { Orders } from "@/components/Orders";
import { Redemption } from "@/components/Redemption";
import { Users } from "@/components/Users";
import { Notification } from "@/components/Notification";
import { ContactDetails } from "@/components/ContactDetails";
import { Settings } from "@/components/Settings";
import { CreateQRCode } from "@/components/CreateQRCode";
import { CommingSoon } from "@/components/comingSoon";
import { Sidebar } from "@/components/Sidebar";

export default function DashboardHome() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const initialTab = useMemo(
    () => searchParams.get("tab") || "dashboard",
    [searchParams]
  );
  const [currentPage, setCurrentPage] = useState(initialTab);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Keep state in sync if user navigates with back/forward
  useEffect(() => {
    const tab = searchParams.get("tab") || "dashboard";
    setCurrentPage(tab);
  }, [searchParams]);

  const updateTab = (nextTab: string) => {
    setCurrentPage(nextTab);
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    params.set("tab", nextTab);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "dashboard":
        // return <Dashboard />;
        return <CommingSoon />;
      case "qr-code":
        return <QRCodeList />;
      // return <CommingSoon />;
      case "create-qr":
        return <CreateQRCode />;
      case "poster-screenshots":
        return <PosterScreenshots />;
      // return <CommingSoon />;
      case "scanned-posters":
        // return <ScannedPosters />;
        return <CommingSoon />;
      case "orders":
        // return <Orders />;
        return <CommingSoon />;
      case "redemption":
        // return <Redemption />;
        return <CommingSoon />;
      case "users":
        return <Users />;
      case "notification":
        // return <Notification />;
        return <CommingSoon />;
      case "contact-details":
        // return <ContactDetails />;
        return <ContactDetails />;
      case "settings":
        // return <Settings />;
        return <CommingSoon />;
      default:
        // return <Dashboard />;
        return <CommingSoon />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={updateTab}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 bg-white">
          {renderCurrentPage()}
        </main>
        <footer className="bg-white border-t px-6 py-4">
          <p className="text-sm text-gray-500 text-center">
            Copyright © 2025 PW Partner Perks. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
