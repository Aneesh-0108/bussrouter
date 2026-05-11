"use client";

import React, { useState } from 'react';
import { Header } from '@/components/header';
import { SearchBar } from '@/components/search-bar';
import { BusCard } from '@/components/bus-card';
import { RequestPanel } from '@/components/request-panel';
import { Bus } from '@/lib/types';

// Dummy data for initial state
const INITIAL_BUSES: Bus[] = [
  {
    id: '1',
    name: 'City Express 101',
    route: 'Downtown - Northside Mall',
    timings: ['08:00 AM', '09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'],
  },
  {
    id: '2',
    name: 'Airport Shuttle A',
    route: 'Central Station - International Airport',
    timings: ['05:00 AM', '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM'],
  },
  {
    id: '3',
    name: 'University Link 42',
    route: 'Campus Square - West End',
    timings: ['07:30 AM', '08:45 AM', '10:15 AM', '12:00 PM', '03:15 PM'],
  },
  {
    id: '4',
    name: 'Tech Park Commuter',
    route: 'Suburbs - Silicon Valley Hub',
    timings: ['06:30 AM', '07:45 AM', '05:00 PM', '06:30 PM'],
  },
  {
    id: '5',
    name: 'Night Owl 99',
    route: 'Entertainment District - Residential',
    timings: ['11:00 PM', '12:30 AM', '02:00 AM'],
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isRequestPanelOpen, setIsRequestPanelOpen] = useState(true);

  // Filter buses based on search query (name or route)
  const filteredBuses = INITIAL_BUSES.filter(
    (bus) =>
      bus.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bus.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 items-start">
          
          {/* LEFT SIDE */}
          <div className="flex flex-col">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
            
            <div className="space-y-4">
              {filteredBuses.length > 0 ? (
                filteredBuses.map((bus) => (
                  <BusCard key={bus.id} bus={bus} />
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 font-medium">No buses found matching "{searchQuery}"</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="hidden lg:block relative">
            {isRequestPanelOpen && (
              <RequestPanel onClose={() => setIsRequestPanelOpen(false)} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
