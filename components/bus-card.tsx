import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Bus } from '@/lib/types';

interface BusCardProps {
  bus: Bus;
}

export function BusCard({ bus }: BusCardProps) {
  return (
    <Card className="rounded-2xl shadow-sm p-5 space-y-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border-slate-200">
      <div className="flex flex-col space-y-1">
        <h2 className="text-lg font-bold text-blue-700">{bus.name}</h2>
        <div className="flex items-center text-slate-500 gap-1.5">
          <MapPin className="w-4 h-4" />
          <span className="text-sm font-medium">{bus.route}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-slate-700 font-medium text-sm">
          <Clock className="w-4 h-4" />
          <span>Timings</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Array.isArray(bus.timings) ? bus.timings : (bus.timings as string).split(', ')).map((time, index) => (
            <span
              key={index}
              className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold tracking-wide"
            >
              {time}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}
