"use client";

import { useEffect, useState } from "react";
import { Activity, ShieldAlert, Globe, ServerCrash, Zap, LogOut } from "lucide-react";
import { useWebsocket } from "../hooks/useWebsocket";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const { alerts, isConnected } = useWebsocket('ws://127.0.0.1:3002/ws');
  const [user, setUser] = useState<{ email: string; role: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("sentinelx_token");
    const userData = localStorage.getItem("sentinelx_user");
    
    if (!token || !userData) {
      router.push("/login");
    } else {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        router.push("/login");
      }
    }
  }, [router]);

  const handleSignOut = () => {
    localStorage.removeItem("sentinelx_token");
    localStorage.removeItem("sentinelx_user");
    router.push("/login");
  };

  // If not authenticated yet, return a loading state or nothing
  if (!user) return <div className="min-h-screen bg-[#0a0a0c]"></div>;

  // Initial mock data for the chart
  const chartData = [
    { time: '10:00', attacks: 40 },
    { time: '10:05', attacks: 30 },
    { time: '10:10', attacks: 45 },
    { time: '10:15', attacks: 50 },
    { time: '10:20', attacks: 35 },
    { time: '10:25', attacks: 60 },
    { time: '10:30', attacks: Math.max(20, alerts.length * 5) },
  ];

  const defaultAlerts = [
    { time: "10:42:01", ip: "192.168.1.104", type: "SQL Injection", severity: "CRITICAL", target: "/api/login" },
    { time: "10:41:55", ip: "45.33.12.98", type: "Brute Force", severity: "HIGH", target: "/admin" },
    { time: "10:41:20", ip: "112.44.2.19", type: "Port Scan", severity: "LOW", target: "tcp/22" },
    { time: "10:40:05", ip: "8.8.4.4", type: "Unauthorized Access", severity: "MEDIUM", target: "/wp-admin" },
  ];

  const displayAlerts = alerts.length > 0 ? alerts : defaultAlerts;

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-300 p-8 font-mono">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-emerald-500" />
            <h1 className="text-3xl font-bold tracking-tight text-white">Sentinel<span className="text-emerald-500">X</span> SIEM</h1>
          </div>
          <div className="flex items-center gap-6 text-sm">
            {isConnected ? (
              <span className="flex items-center gap-2 text-emerald-400">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span> 
                WS CONNECTED
              </span>
            ) : (
              <span className="flex items-center gap-2 text-rose-500">
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                WS DISCONNECTED
              </span>
            )}
            
            <div className="flex items-center gap-3 border-l border-slate-800 pl-6">
              <div className="text-right">
                <div className="text-slate-300 font-semibold">{user.email}</div>
                <div className="text-emerald-500 text-xs">{user.role}</div>
              </div>
              <button 
                onClick={handleSignOut}
                className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 rounded transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: "Total Logs Ingested", value: "142,304", icon: Activity, color: "text-blue-500" },
            { label: "Active Threats", value: alerts.length + 24, icon: ShieldAlert, color: "text-rose-500" },
            { label: "Global IPs Blocked", value: "1,492", icon: Globe, color: "text-indigo-500" },
            { label: "Failed Auth Attempts", value: "8,391", icon: ServerCrash, color: "text-amber-500" },
          ].map((stat, i) => (
            <div key={i} className="bg-[#111115] border border-slate-800 p-6 rounded-lg relative overflow-hidden group hover:border-slate-700 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-4 -mt-4" />
              <div className="flex justify-between items-start mb-4">
                <span className="text-slate-400 text-sm">{stat.label}</span>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <span className="text-3xl font-bold text-white">{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Charts & Map Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-[#111115] border border-slate-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-500" /> Attack Frequency
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAttacks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="attacks" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAttacks)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Threat Intelligence / Map placeholder */}
          <div className="bg-[#111115] border border-slate-800 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Threat Intelligence</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Top Attacker</span>
                  <span className="text-rose-400">185.12.34.99 (RU)</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Most Targeted</span>
                  <span className="text-emerald-400">/api/events</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400">Peak Time</span>
                  <span className="text-white">03:00 UTC</span>
                </div>
              </div>
            </div>
            
            <div className="mt-6 border border-slate-800 rounded flex items-center justify-center bg-[#0a0a0c] h-32 relative overflow-hidden">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500 via-[#0a0a0c] to-[#0a0a0c]"></div>
              <Globe className="w-12 h-12 text-emerald-500 opacity-50" />
              <span className="absolute bottom-2 text-[10px] text-slate-500 tracking-widest">GEOLOCATION MAPPING ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Live Attack Feed */}
        <div className="bg-[#111115] border border-slate-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-500" /> Live Attack Stream
            </h2>
            <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-300">REAL-TIME</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500">
                  <th className="pb-3 font-medium">TIMESTAMP</th>
                  <th className="pb-3 font-medium">SOURCE IP</th>
                  <th className="pb-3 font-medium">EVENT TYPE</th>
                  <th className="pb-3 font-medium">SEVERITY</th>
                  <th className="pb-3 font-medium">TARGET</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {displayAlerts.map((log: any, i: number) => (
                  <tr key={i} className="group hover:bg-white/5 transition-colors">
                    <td className="py-3 text-slate-400">{log.time}</td>
                    <td className="py-3 font-mono text-emerald-400">{log.ip}</td>
                    <td className="py-3 text-slate-300">{log.type}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded text-xs ${
                        log.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        log.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                        log.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500">{log.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
