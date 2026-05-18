"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

import { Header } from '@/components/header';

export default function AddBusPage() {
  const [busName, setBusName] = useState('');
  const [route, setRoute] = useState('');
  const [timings, setTimings] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!busName.trim() || !route.trim() || !timings.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }

    console.log("FORM SUBMITTED");
    console.log("CALLING API");

    try {
      const parsedTimings = timings.split(',').map(t => t.trim()).filter(Boolean);
      const formattedRoute = route.replace('->', '→');

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: busName.trim(),
          route: formattedRoute,
          timings: parsedTimings
        })
      });

      console.log("API RESPONSE", res.status);

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.error || 'Failed to send request.');
        return;
      }

      toast.success('Request sent!', {
        description: "We'll review your request.",
      });

      // Clear form after submit
      setBusName('');
      setRoute('');
      setTimings('');
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error('Something went wrong.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <Header />
      
      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Add Bus</h1>
          <p className="text-slate-500 mt-2">Submit a new bus request for review</p>
        </div>

        <Card className="rounded-2xl shadow-md p-6 border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="busName" className="text-sm font-semibold text-slate-700">
                Bus Name
              </label>
              <Input
                id="busName"
                type="text"
                value={busName}
                onChange={(e) => setBusName(e.target.value)}
                placeholder="e.g. City Express"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="route" className="text-sm font-semibold text-slate-700">
                Route
              </label>
              <Input
                id="route"
                type="text"
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                placeholder="e.g. Mangalore &rarr; Karkala"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="timings" className="text-sm font-semibold text-slate-700">
                Timings
              </label>
              <Input
                id="timings"
                type="text"
                value={timings}
                onChange={(e) => setTimings(e.target.value)}
                placeholder="e.g. 06:00 AM, 09:30 AM"
              />
              <p className="text-xs text-slate-500 mt-1.5 ml-1">
                Separate multiple timings with commas
              </p>
            </div>

            <Button type="submit" className="w-full mt-2">
              Send Request
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
