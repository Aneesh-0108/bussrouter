import React from 'react';
import { BusFront, Plus } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-white border-b border-slate-200 shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-10">
      <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
        <div className="bg-blue-600 p-2.5 rounded-xl text-white">
          <BusFront className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
            Bus Router
          </h1>
          <p className="text-sm text-slate-500 font-medium">
            Find. Ride. Reach.
          </p>
        </div>
      </Link>
      <Link 
        href="/add-bus"
        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition-colors text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow"
      >
        <Plus className="w-4 h-4" />
        Add Bus
      </Link>
    </header>
  );
}
