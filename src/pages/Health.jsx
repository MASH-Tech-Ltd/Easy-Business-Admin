import { Activity, Cpu, HardDrive, Wifi, Server, Monitor, Code, Clock, Layers } from 'lucide-react';
import { useGetSystemHealthQuery } from '../store/apiSlice';

export default function Health() {
  const { data: healthRes } = useGetSystemHealthQuery(undefined, {
    pollingInterval: 60000,
  });
  
  const healthData = healthRes?.data || null;

  return (
    <div className="space-y-8 w-full animate-fade-in pb-12">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">System Health & Metrics</h2>
          <p className="text-slate-500 text-sm mt-1">Real-time infrastructure performance and service status.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Clock className="w-16 h-16 text-blue-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Server className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-sm">Node.js Server Uptime</h3>
          </div>
          <p className="text-3xl font-bold text-slate-800 tracking-tight">{healthData?.processUptime || '---'}</p>
          <div className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-md border border-emerald-100">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            Online & Stable
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Monitor className="w-16 h-16 text-slate-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Monitor className="w-5 h-5 text-slate-600" />
            <h3 className="font-semibold text-sm">Operating System</h3>
          </div>
          <p className="text-xl font-bold text-slate-800 tracking-tight">{healthData?.os || '---'}</p>
          <p className="text-xs text-slate-500 mt-2 font-medium">Arch: {healthData?.arch || '---'}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group lg:col-span-2">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Cpu className="w-16 h-16 text-rose-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Cpu className="w-5 h-5 text-rose-600" />
            <h3 className="font-semibold text-sm">Processor Information</h3>
          </div>
          <p className="text-xl font-bold text-slate-800 tracking-tight leading-tight mb-2 max-w-[85%]">{healthData?.cpu || '---'}</p>
          <div className="flex items-center gap-4 text-sm mt-3">
            <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              <span className="font-medium">{healthData?.cpuCores || 0}</span> Cores
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
              Load Avg: <span className="font-medium text-rose-600">{healthData?.loadAvg || '---'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group lg:col-span-2">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Activity className="w-16 h-16 text-emerald-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Activity className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-sm">Memory Allocation (RAM)</h3>
          </div>
          <p className="text-3xl font-bold text-slate-800 tracking-tight">{healthData?.memory || '---'}</p>
          
          <div className="mt-5 w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
            <div 
              className={`h-2.5 rounded-full transition-all duration-1000 ${
                (healthData?.memoryPercent || 0) > 85 ? 'bg-red-500' : 
                (healthData?.memoryPercent || 0) > 70 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${healthData?.memoryPercent || 0}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center mt-2 text-xs font-medium text-slate-500">
            <span>Used</span>
            <span>{healthData?.memoryPercent || 0}% Utilized</span>
          </div>
          {healthData?.memoryBreakdown && (
            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Active Apps</span>
                <span className="font-semibold text-slate-700">
                  {(healthData.memoryBreakdown.activeUsedMB / 1024).toFixed(2)} GB ({healthData.memoryBreakdown.activeUsedPercent}%)
                </span>
              </div>
              <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                <span className="text-slate-400 block text-[11px]">OS Cache / Buffers</span>
                <span className="font-semibold text-slate-700">
                  {(healthData.memoryBreakdown.cachedOrBuffersMB / 1024).toFixed(2)} GB ({healthData.memoryBreakdown.cachedOrBuffersPercent}%)
                </span>
              </div>
              <div className="bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Backend Node RSS</span>
                <span className="font-semibold text-slate-700">
                  {healthData.memoryBreakdown.nodeRssMB} MB ({healthData.memoryBreakdown.nodeRssPercentOfSystem}%)
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group lg:col-span-2">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <HardDrive className="w-16 h-16 text-slate-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <HardDrive className="w-5 h-5 text-slate-600" />
            <h3 className="font-semibold text-sm">Server Disk Storage</h3>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-bold text-slate-800 tracking-tight">
              {healthData?.disk?.free || healthData?.diskFree || '---'}
            </p>
            <span className="text-sm font-medium text-slate-500">
              Free / {healthData?.disk?.total || healthData?.diskTotal || '---'} Total
            </span>
          </div>
          
          <div className="mt-5 w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
            <div 
              className={`h-2.5 rounded-full transition-all duration-1000 ${
                (healthData?.disk?.percent || healthData?.diskPercent || 0) > 85 ? 'bg-red-500' : 
                (healthData?.disk?.percent || healthData?.diskPercent || 0) > 70 ? 'bg-amber-500' : 'bg-slate-500'
              }`}
              style={{ width: `${healthData?.disk?.percent || healthData?.diskPercent || 0}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center mt-2 text-xs font-medium text-slate-500">
            <span>Used: {healthData?.disk?.used || healthData?.diskUsed || '---'}</span>
            <span className="font-semibold text-slate-600">{healthData?.disk?.percent || healthData?.diskPercent || 0}% Utilized</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group lg:col-span-4">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wifi className="w-16 h-16 text-amber-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Wifi className="w-5 h-5 text-amber-600" />
            <h3 className="font-semibold text-sm">Network Configuration</h3>
          </div>
          <div className="flex flex-wrap items-center gap-8 md:gap-16">
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{healthData?.ipAddress ? '***.***.***.***' : '---'}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Internal IP Address</p>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{healthData?.hostname ? '********' : '---'}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Hostname</p>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-2xl font-bold text-slate-800 tracking-tight">{healthData?.latency || 'Real-time'}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium">Network Latency</p>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                  Active & Secured
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-medium">Connection Status</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group lg:col-span-4">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Code className="w-16 h-16 text-slate-600" />
          </div>
          <div className="flex items-center gap-3 mb-4 text-slate-600">
            <Code className="w-5 h-5 text-slate-600" />
            <h3 className="font-semibold text-sm">Node.js Process Details</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-slate-500 font-medium">Machine OS Uptime</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.osUptime || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Process PID</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.processPid || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Heap Used / Limit</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.heapUsed || '---'} <span className="text-sm text-slate-400 font-normal">/ {healthData?.v8HeapLimit || '---'}</span></p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Process RSS (Resident Set)</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.processRss || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">External Memory</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.externalMem || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Array Buffers</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.arrayBuffers || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Node Version</p>
              <p className="text-xl font-bold text-slate-800 mt-1">{healthData?.nodeVersion || '---'}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Environment</p>
              <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-blue-700 bg-blue-50 w-fit px-3 py-1 rounded-full border border-blue-100 uppercase tracking-wider">
                {healthData?.env || '---'}
              </div>
            </div>
          </div>
        </div>

        {/* RAM Usage Breakdown: Where & Why */}
        {healthData?.memoryBreakdown && (
          <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm lg:col-span-4 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <Layers className="w-5 h-5 text-emerald-600" />
                <div>
                  <h3 className="font-semibold text-base text-slate-900">
                    RAM Usage Breakdown — Where &amp; Why
                  </h3>
                  <p className="text-xs text-slate-500">
                    Live process-level memory allocation and Node.js heap distribution across {healthData.memory}
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 w-fit">
                Total Used: {healthData.memoryPercent}% ({(healthData.memoryBreakdown.usedMB / 1024).toFixed(2)} GB)
              </span>
            </div>

            {/* Top Processes Table */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Active Processes Using System RAM
              </h4>
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">Service / Process</th>
                      <th className="py-2.5 px-3">PID</th>
                      <th className="py-2.5 px-4">Why It Uses RAM</th>
                      <th className="py-2.5 px-4 text-right">Memory</th>
                      <th className="py-2.5 px-4 w-44">% of Total RAM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(healthData.memoryBreakdown.topProcesses || []).map((proc) => (
                      <tr key={`${proc.pid}-${proc.name}`} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-slate-800">{proc.serviceLabel}</div>
                          <div className="text-[11px] font-mono text-slate-400">{proc.name}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{proc.pid}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-600 max-w-md">{proc.reason}</td>
                        <td className="py-2.5 px-4 text-right font-semibold text-slate-800 whitespace-nowrap">
                          {proc.rssMB >= 1024
                            ? `${(proc.rssMB / 1024).toFixed(2)} GB`
                            : `${proc.rssMB} MB`}
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-2 rounded-full bg-emerald-500"
                                style={{ width: `${Math.min(100, Math.max(2, proc.percentOfTotal * 2))}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-700 w-11 text-right">
                              {proc.percentOfTotal}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Node.js Internal Breakdown */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Backend Node.js Memory Breakdown ({healthData.memoryBreakdown.nodeRssMB} MB RSS = {healthData.memoryBreakdown.nodeRssPercentOfSystem}% of Server RAM)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                {(healthData.memoryBreakdown.nodeBreakdown || []).map((item) => (
                  <div
                    key={item.key}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {item.percentOfRss}%
                        </span>
                      </div>
                      <p className="text-lg font-bold text-slate-900 mt-1">{item.mb} MB</p>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{item.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
