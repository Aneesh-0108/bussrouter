"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

import { Header } from '@/components/header';
import { PLACES } from '@/lib/places';

const selectClassName =
  "flex h-11 w-full rounded-lg border border-slate-300 bg-background px-3 py-2 text-sm ring-offset-background transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50";

export default function AddBusPage() {
  const [busName, setBusName] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [timings, setTimings] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!busName.trim() || !from || !to || !timings.trim()) {
      toast.error('Please fill in all fields.');
      return;
    }

    if (from === to) {
      toast.error('From and To cannot be the same.');
      return;
    }

    console.log("FORM SUBMITTED");
    console.log("CALLING API");

    try {
      const parsedTimings = timings.split(',').map(t => t.trim()).filter(Boolean);
      const route = `${from} → ${to}`;

      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: busName.trim(),
          route,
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
      setFrom('');
      setTo('');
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
              <label htmlFor="from" className="text-sm font-semibold text-slate-700">
                From
              </label>
              <select
                id="from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className={selectClassName}
              >
                <option value="">Select starting place</option>
                {PLACES.map((place) => (
                  <option key={place} value={place}>
                    {place}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="to" className="text-sm font-semibold text-slate-700">
                To
              </label>
              <select
                id="to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className={selectClassName}
              >
                <option value="">Select destination</option>
                {PLACES.map((place) => (
                  <option key={place} value={place}>
                    {place}
                  </option>
                ))}
              </select>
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
