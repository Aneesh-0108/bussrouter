import React from 'react';
import { Header } from '@/components/header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BusList } from '@/components/bus-list';
import { Bus } from '@/lib/types';
import prisma from '@/lib/prisma';

type PlatformStats = {
  approvedBuses: number;
  pendingReviews: number;
};

type BusApiResponse = {
  id: string;
  name: string;
  route: string;
  timings: string;
  createdAt?: string;
};

// Helper function to parse timings
export function parseTimings(timingsStr: string): string {
  try {
    const parsed = JSON.parse(timingsStr);
    if (Array.isArray(parsed)) {
      return parsed.join(', ');
    }
    return timingsStr;
  } catch {
    return timingsStr;
  }
}

// Data fetching helper
async function getBuses(): Promise<BusApiResponse[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/buses`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch buses');
    return res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}

async function getPlatformStats(): Promise<PlatformStats> {
  const [approvedBuses, pendingReviews] = await Promise.all([
    prisma.bus.count(),
    prisma.request.count(),
  ]);

  return {
    approvedBuses,
    pendingReviews,
  };
}

export default async function Home() {
  const [rawBuses, platformStats] = await Promise.all([
    getBuses(),
    getPlatformStats(),
  ]);
  
  // Format buses to match expected types
  const buses: Bus[] = rawBuses.map((bus) => ({
    id: bus.id,
    name: bus.name,
    route: bus.route,
    timings: bus.timings ? parseTimings(bus.timings) : '',
    createdAt: bus.createdAt
  }));

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8 items-start">
          
          {/* LEFT SIDE */}
          {buses.length > 0 ? (
            <BusList initialBuses={buses} />
          ) : (
            <div className="flex flex-col">
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center min-h-[300px]">
                <p className="text-slate-500 font-medium text-lg">No approved buses available</p>
              </div>
            </div>
          )}

          {/* RIGHT SIDE */}
          <div className="relative space-y-6">
            <Card className="rounded-xl shadow-sm border-slate-200 bg-white">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-slate-800">How BusRouter Works</CardTitle>
                <CardDescription className="text-slate-500">
                  Find, submit, and explore verified bus routes.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold shrink-0">1</div>
                    <div className="w-0.5 h-full bg-slate-100 my-1"></div>
                  </div>
                  <div className="pb-4 pt-0.5 text-sm text-slate-600">
                    Search buses by route or bus name
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold shrink-0">2</div>
                    <div className="w-0.5 h-full bg-slate-100 my-1"></div>
                  </div>
                  <div className="pb-4 pt-0.5 text-sm text-slate-600">
                    Use Add Bus to submit new routes
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold shrink-0">3</div>
                    <div className="w-0.5 h-full bg-slate-100 my-1"></div>
                  </div>
                  <div className="pb-4 pt-0.5 text-sm text-slate-600">
                    Admin reviews and verifies submissions
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-semibold shrink-0">4</div>
                  </div>
                  <div className="pt-0.5 text-sm text-slate-600">
                    Approved buses become publicly visible
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-xl shadow-sm border-slate-200 bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Platform Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Approved Buses</span>
                    <span className="text-sm font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">{platformStats.approvedBuses}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-600">Pending Reviews</span>
                    <span className="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{platformStats.pendingReviews}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
