import React, { useState } from 'react';
import { Clock, FileText, Search } from 'lucide-react';
import { AuditLog } from '../types';

interface AuditLogViewProps {
  auditLogs: AuditLog[];
}

export default function AuditLogView({ auditLogs }: AuditLogViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const query = searchTerm.trim().toLowerCase();
  const filteredLogs = auditLogs.filter((log) =>
    [log.id, log.timestamp, log.user, log.role, log.action, log.details, log.ipAddress]
      .some((value) => value.toLowerCase().includes(query))
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold font-display text-port-blue-900">
          <Clock className="h-6 w-6 text-port-orange-500" />
          Audit Log
        </h2>
        <p className="mt-1 text-xs text-gray-500">Review the permanent record of system activity, security events, and user actions.</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold font-display text-gray-900">
              <FileText className="h-4 w-4 text-port-blue-700" />
              Secure Activity Logs
            </h3>
            <p className="mt-0.5 text-[10px] text-gray-500">All recorded actions are listed below for accountability and review.</p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              id="audit_log_search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search audit logs..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-port-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-3.5">Log ID</th><th className="px-6 py-3.5">Timestamp</th>
                <th className="px-6 py-3.5">Active User</th><th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Action</th><th className="px-6 py-3.5">Details</th>
                <th className="px-6 py-3.5 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-[11px] text-gray-700">
              {filteredLogs.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-10 text-center text-gray-400">No audit logs found.</td></tr>
              ) : filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-port-blue-50/20">
                  <td className="px-6 py-3.5 font-mono font-bold text-port-blue-700">{log.id}</td>
                  <td className="px-6 py-3.5 whitespace-nowrap font-mono text-gray-500">{log.timestamp.replace('T', ' ')}</td>
                  <td className="px-6 py-3.5 font-semibold text-gray-900">{log.user}</td>
                  <td className="px-6 py-3.5"><span className="rounded bg-gray-100 px-1.5 py-0.5 text-[9px] font-bold text-gray-700">{log.role}</span></td>
                  <td className="px-6 py-3.5 font-bold text-gray-900">{log.action}</td>
                  <td className="px-6 py-3.5 text-gray-500">{log.details}</td>
                  <td className="px-6 py-3.5 text-right font-mono text-[10px] text-gray-400">{log.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
