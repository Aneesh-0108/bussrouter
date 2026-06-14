"use client";

import React, { useState } from 'react';
import { SearchBar } from '@/components/search-bar';
import { BusCard } from '@/components/bus-card';
import { Bus } from '@/lib/types';

interface BusListProps {
  initialBuses: Bus[];
}

export function BusList({ initialBuses }: BusListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBuses = initialBuses.filter(
    (bus) =>
      bus.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bus.route.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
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
  );
}
