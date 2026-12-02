"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Header } from "@/components/header";
import { PLACES } from "@/lib/places";
import { BUS_NAME_MAX_LENGTH, buildRoute } from "@/lib/bus-utils";

const selectClassName =
  "flex h-11 w-full rounded-lg border border-slate-300 bg-background px-3 py-2 text-sm ring-offset-background transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50";
const HOUR_OPTIONS = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, "0")
);
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, index) =>
  String(index).padStart(2, "0")
);
const PERIOD_OPTIONS = ["AM", "PM"] as const;

function formatTiming(hour: string, minute: string, period: string) {
  return `${hour}:${minute} ${period}`;
}

export default function AddBusPage() {
  const [busName, setBusName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [period, setPeriod] = useState<"" | "AM" | "PM">("");
  const [timings, setTimings] = useState<string[]>([]);

  const addTiming = () => {
    if (!hour || !minute || !period) {
      toast.error("Select hour, minute, and AM/PM first.");
      return;
    }

    const nextTiming = formatTiming(hour, minute, period);

    if (timings.includes(nextTiming)) {
      toast.error("Duplicate timings are not allowed.");
      return;
    }

    setTimings((currentTimings) => [...currentTimings, nextTiming]);
    setHour("");
    setMinute("");
    setPeriod("");
  };

  const removeTiming = (timingToRemove: string) => {
    setTimings((currentTimings) =>
      currentTimings.filter((timing) => timing !== timingToRemove)
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedBusName = busName.trim();

    if (!trimmedBusName) {
      toast.error("Bus name is required.");
      return;
    }

    if (trimmedBusName.length > BUS_NAME_MAX_LENGTH) {
      toast.error(`Bus name must be ${BUS_NAME_MAX_LENGTH} characters or fewer.`);
      return;
    }

    if (!from || !to) {
      toast.error("Route is required.");
      return;
    }

    if (from === to) {
      toast.error("From and To cannot be the same.");
      return;
    }

    if (timings.length === 0) {
      toast.error("At least one timing is required.");
      return;
    }

    try {
      const route = buildRoute(from, to);
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedBusName,
          route,
          timings,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to send request.");
        return;
      }

      toast.success("Request sent!", {
        description: "We'll review your request.",
      });

      setBusName("");
      setFrom("");
      setTo("");
      setHour("");
      setMinute("");
      setPeriod("");
      setTimings([]);
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Something went wrong.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <Header />

      <main className="flex-1 max-w-xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Add Bus
          </h1>
          <p className="text-slate-500 mt-2">
            Submit a new bus request for review
          </p>
        </div>

        <Card className="rounded-2xl shadow-md p-6 border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="busName"
                className="text-sm font-semibold text-slate-700"
              >
                Bus Name
              </label>
              <Input
                id="busName"
                type="text"
                value={busName}
                onChange={(event) => setBusName(event.target.value)}
                placeholder="e.g. City Express"
                maxLength={BUS_NAME_MAX_LENGTH}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="from"
                className="text-sm font-semibold text-slate-700"
              >
                From
              </label>
              <select
                id="from"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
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
                onChange={(event) => setTo(event.target.value)}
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
              <label
                htmlFor="hour"
                className="text-sm font-semibold text-slate-700"
              >
                Timings
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <select
                  id="hour"
                  value={hour}
                  onChange={(event) => setHour(event.target.value)}
                  className={selectClassName}
                >
                  <option value="">Hour</option>
                  {HOUR_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <select
                  value={minute}
                  onChange={(event) => setMinute(event.target.value)}
                  className={selectClassName}
                >
                  <option value="">Minute</option>
                  {MINUTE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <select
                  value={period}
                  onChange={(event) =>
                    setPeriod(event.target.value as "" | "AM" | "PM")
                  }
                  className={selectClassName}
                >
                  <option value="">AM / PM</option>
                  {PERIOD_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <Button type="button" onClick={addTiming} className="w-full sm:w-auto">
                  Add Time
                </Button>
              </div>

              {timings.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {timings.map((timing) => (
                    <button
                      key={timing}
                      type="button"
                      onClick={() => removeTiming(timing)}
                      className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold tracking-wide text-blue-700"
                    >
                      {timing} x
                    </button>
                  ))}
                </div>
              ) : null}

              <p className="text-xs text-slate-500 mt-1.5 ml-1">
                Add one or more timings. Click a timing to remove it.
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
