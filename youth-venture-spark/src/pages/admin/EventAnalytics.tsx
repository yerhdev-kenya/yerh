import { useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvent, useEventRoster } from "@/hooks/useEvents";
import { useEventStakeholders } from "@/hooks/useEventStakeholders";
import { getEffectiveEventStatus, eventLocationLabel } from "@/lib/types/events";
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  Calendar,
  Clock,
  TrendingUp,
  UserX,
  ClipboardList,
  Building2,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

export default function EventAnalytics() {
  const { id } = useParams<{ id: string }>();
  const { data: event, isLoading: eventLoading, error: eventError } = useEvent(id);
  const { data: roster = [], isLoading: rosterLoading } = useEventRoster(id);
  const { data: stakeholders = [] } = useEventStakeholders(id);

  const stats = useMemo(() => {
    const totalRegs = roster.length;
    const totalCheckins = roster.filter((r) => r.attended || r.checkin_time).length;
    const checkinRate = totalRegs > 0 ? Math.round((totalCheckins / totalRegs) * 100) : 0;
    const noShows = Math.max(0, totalRegs - totalCheckins);
    const capacity = event?.capacity ?? null;
    const capacityFillRate =
      capacity && capacity > 0 ? Math.min(100, Math.round((totalRegs / capacity) * 100)) : null;

    // Registrations by date
    const regMap = new Map<string, number>();
    for (const r of roster) {
      if (!r.registered_at) continue;
      const day = new Date(r.registered_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      regMap.set(day, (regMap.get(day) ?? 0) + 1);
    }
    const regsOverTime = Array.from(regMap.entries()).map(([date, count]) => ({
      date,
      registrations: count,
    }));

    // Checkins timeline
    const checkinMap = new Map<string, number>();
    for (const r of roster) {
      if (!r.checkin_time) continue;
      const time = new Date(r.checkin_time).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      checkinMap.set(time, (checkinMap.get(time) ?? 0) + 1);
    }
    const checkinsOverTime = Array.from(checkinMap.entries()).map(([time, count]) => ({
      time,
      checkins: count,
    }));

    return {
      totalRegs,
      totalCheckins,
      checkinRate,
      noShows,
      capacity,
      capacityFillRate,
      regsOverTime,
      checkinsOverTime,
    };
  }, [roster, event]);

  if (eventLoading || rosterLoading) {
    return (
      <AppShell title="Event Analytics" subtitle="Loading metrics…">
        <div className="space-y-6">
          <Skeleton className="h-10 w-48 rounded-lg" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (eventError || !event) {
    return (
      <AppShell title="Event Analytics" subtitle="Event not found">
        <div className="card-soft p-8 text-center">
          <p className="text-red-500 font-medium">Could not load this event.</p>
          <Link to="/admin/events" className="mt-4 inline-block">
            <Button variant="outline" size="sm">
              <ArrowLeft className="size-4 mr-2" /> Back to events
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const effectiveStatus = getEffectiveEventStatus(event);

  return (
    <AppShell
      title={`Analytics · ${event.title}`}
      subtitle="Attendance, engagement and registration metrics for this convening."
      actions={
        <div className="flex gap-2">
          <Link to={`/admin/events/${event.id}/attendance`}>
            <Button size="sm" className="bg-navy text-white hover:bg-navy/90">
              <ClipboardList className="size-4 mr-1.5" /> Check-in & Roster
            </Button>
          </Link>
          <Link to="/admin/events">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4 mr-1.5" /> All events
            </Button>
          </Link>
        </div>
      }
    >
      {/* Event Header Banner */}
      <div className="card-soft mb-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Pill
                tone={
                  effectiveStatus === "postponed"
                    ? "danger"
                    : effectiveStatus === "completed"
                      ? "default"
                      : "gold"
                }
              >
                {effectiveStatus}
              </Pill>
              <Pill tone="navy">{event.delivery_mode}</Pill>
              {event.cohort_name && <Pill tone="gold">Cohort: {event.cohort_name}</Pill>}
            </div>
            <h2 className="font-display text-2xl font-bold text-navy">{event.title}</h2>
            <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5" />{" "}
                {new Date(event.start_time).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {eventLocationLabel(event)}
              </span>
            </div>
          </div>

          {event.check_in_code && (
            <div className="rounded-2xl border border-navy/20 bg-navy/5 p-4 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Check-in Code
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-navy">
                {event.check_in_code}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Registrations
            </span>
            <Users className="size-4 text-navy/60" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-navy">{stats.totalRegs}</div>
          <div className="mt-1 text-xs text-muted-foreground">
            {stats.capacity != null
              ? `of ${stats.capacity} capacity (${stats.capacityFillRate ?? 0}%)`
              : "Unlimited capacity"}
          </div>
        </div>

        <div className="card-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Total Check-ins
            </span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-navy">
            {stats.totalCheckins}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Confirmed attendees</div>
        </div>

        <div className="card-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Check-in Rate
            </span>
            <TrendingUp className="size-4 text-gold" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-navy">
            {stats.checkinRate}%
          </div>
          <div className="mt-1 text-xs text-muted-foreground">Turnout percentage</div>
        </div>

        <div className="card-soft p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              No-Shows
            </span>
            <UserX className="size-4 text-rose-500" />
          </div>
          <div className="mt-3 font-display text-3xl font-bold text-navy">{stats.noShows}</div>
          <div className="mt-1 text-xs text-muted-foreground">Registered but not checked-in</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2 mb-8">
        <div className="card-soft p-5 min-w-0">
          <SectionTitle
            title="Registrations over time"
            subtitle="Cumulative signup trend by date"
          />
          {stats.regsOverTime.length === 0 ? (
            <EmptyHint>No registrations recorded yet.</EmptyHint>
          ) : (
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.regsOverTime}>
                  <defs>
                    <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e293b" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#1e293b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e5e5ef" strokeDasharray="3 3" />
                  <XAxis dataKey="date" stroke="#6b6b80" fontSize={11} />
                  <YAxis stroke="#6b6b80" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    stroke="#1e293b"
                    fillOpacity={1}
                    fill="url(#regGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-soft p-5 min-w-0">
          <SectionTitle
            title="Check-ins distribution"
            subtitle="Attendees checking in over the event window"
          />
          {stats.checkinsOverTime.length === 0 ? (
            <EmptyHint>No check-in timestamps recorded yet.</EmptyHint>
          ) : (
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.checkinsOverTime}>
                  <CartesianGrid stroke="#e5e5ef" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#6b6b80" fontSize={11} />
                  <YAxis stroke="#6b6b80" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="checkins" fill="#d4af37" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Stakeholders list if any */}
      {stakeholders.length > 0 && (
        <div className="card-soft p-5 mb-8">
          <SectionTitle
            title="Partners & Stakeholders"
            subtitle={`${stakeholders.length} organization${stakeholders.length === 1 ? "" : "s"} affiliated with this event`}
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            {stakeholders.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-3 p-3 rounded-xl border border-border/60 bg-white"
              >
                {s.logo_url ? (
                  <img
                    src={s.logo_url}
                    alt={s.name}
                    className="size-8 object-contain rounded shrink-0"
                  />
                ) : (
                  <div className="size-8 rounded-lg bg-navy/5 flex items-center justify-center text-navy shrink-0">
                    <Building2 className="size-4" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-navy truncate">{s.name}</div>
                  <div className="text-[10px] text-muted-foreground capitalize">{s.type}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
