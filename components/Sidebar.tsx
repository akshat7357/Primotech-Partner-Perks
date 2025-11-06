"use client";

import { Home, QrCode, FileText, Users, ShoppingCart, Bell, Phone, Settings, X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import logo from '@/assets/images/svg/Logo.svg';

interface SidebarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { 
    id: 'qr-code', 
    label: 'QR Code', 
    icon: QrCode,
    subItems: [
      { id: 'qr-code', label: 'QR Code List' },
      { id: 'create-qr', label: 'Create QR Code' },
      { id: 'scanned-posters', label: 'Scanned Posters' },
      { id: 'poster-screenshots', label: 'Poster Screenshots' },
    ]
  },
  // { id: 'scanned-posters', label: 'Scanned Posters', icon: FileText },
  // { id: 'poster-screenshots', label: 'Poster Screenshots', icon: FileText },
  { id: 'redemption', label: 'Redemption', icon: FileText },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'notification', label: 'Notification', icon: Bell },
  { id: 'contact-details', label: 'Contact Details', icon: Phone },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, setCurrentPage, isOpen, setIsOpen }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed md:static inset-y-0 left-0 z-50 w-64 sidebar-gradient transform transition-transform duration-300 ease-in-out md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo and close button */}
          <div className="bg-white flex items-center justify-between p-4 border-b border-white/10">
            {/* <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-bold text-lg">PW</span>
              </div>
              <div className="text-white">
                <div className="font-bold text-sm">PARTNER</div>
                <div className="text-xs opacity-90">PERKS</div>
              </div>
            </div> */}
            <Image src={logo} alt="Logo" width={200} height={200} />
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-white hover:bg-white/10 p-1 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id || 
                (item.subItems && item.subItems.some(sub => sub.id === currentPage));

              return (
                <div key={item.id}>
                  <button
                    onClick={() => {
                      setCurrentPage(item.id);
                      if (window.innerWidth < 768) setIsOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200",
                      isActive
                        ? "bg-white/20 text-white shadow-lg"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                  
                  {/* Sub items for QR Code */}
                  {item.id === 'qr-code' && item.subItems && (
                    <div className="ml-8 mt-2 space-y-1">
                      {item.subItems.map((subItem) => (
                        <button
                          key={subItem.id}
                          onClick={() => {
                            setCurrentPage(subItem.id);
                            if (window.innerWidth < 768) setIsOpen(false);
                          }}
                          className={cn(
                            "w-full flex items-center space-x-3 px-4 py-2 rounded-lg text-left text-sm transition-all duration-200",
                            currentPage === subItem.id
                              ? "bg-white/20 text-white"
                              : "text-white/70 hover:bg-white/10 hover:text-white"
                          )}
                        >
                          {subItem.id === 'create-qr' ? (
                            <Plus className="w-4 h-4" />
                          ) : (
                            <QrCode className="w-4 h-4" />
                          )}
                          <span>{subItem.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}