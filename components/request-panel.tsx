"use client";

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface RequestPanelProps {
  onClose?: () => void;
}

export function RequestPanel({ onClose }: RequestPanelProps) {
  const [busName, setBusName] = useState('');
  const [route, setRoute] = useState('');
  const [timings, setTimings] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!busName || !route || !timings) {
      toast.error('Please fill in all fields');
      return;
    }
    toast.success('Request sent!', {
      description: "We'll review your request.",
    });
    setBusName('');
    setRoute('');
    setTimings('');
  };

  return (
    <Card className="sticky top-6 rounded-2xl shadow-sm p-6 border-slate-200">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Request a Bus</h2>
          <p className="text-sm text-slate-500 mt-1">
            Can't find your bus? Let us know.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="busName" className="text-sm font-medium text-slate-700">
            Bus Name
          </label>
          <input
            id="busName"
            type="text"
            value={busName}
            onChange={(e) => setBusName(e.target.value)}
            placeholder="e.g. Express 404"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="route" className="text-sm font-medium text-slate-700">
            Route
          </label>
          <input
            id="route"
            type="text"
            value={route}
            onChange={(e) => setRoute(e.target.value)}
            placeholder="e.g. Downtown - Airport"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="timings" className="text-sm font-medium text-slate-700">
            Timings
          </label>
          <input
            id="timings"
            type="text"
            value={timings}
            onChange={(e) => setTimings(e.target.value)}
            placeholder="e.g. 08:00 AM, 10:30 AM"
            className="w-full h-10 px-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm transition-all"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm mt-2"
        >
          Send Request
        </button>
      </form>
    </Card>
  );
}
