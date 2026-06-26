import React from 'react';
import { Database, Sliders, FileText } from 'lucide-react';
import { MathText } from '../shared/MathText';

interface DashboardTabProps {
  dashboardMetrics: any;
  isMetricsLoading: boolean;
  vaultQuestions: any[];
  cleanLatexString: (str: string) => string;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  dashboardMetrics,
  isMetricsLoading,
  vaultQuestions,
  cleanLatexString
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20 p-8 animate-in fade-in duration-200">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight font-sans">Command Center</h1>
        <p className="text-slate-500 mt-1">Repository overview and real-time system status.</p>
      </div>

      {/* Grid Card Collection - 3 Core Live Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-4">
        {/* Card 1: Total Verified Questions */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Verified Questions</h3>
            <p className="text-3xl font-extrabold text-slate-800">
              {dashboardMetrics?.total_questions ?? (isMetricsLoading ? '...' : '0')}
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl">
            <Database className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Platform Streams Active */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1.5">Platform Streams Active</h3>
            <div className="flex gap-1.5 mt-1">
              {['JEE', 'NEET', 'CBSE'].map(str => (
                <span key={str} className="bg-purple-50 text-purple-600 px-2.5 py-1 rounded-md text-xs font-bold border border-purple-100">
                  {str}
                </span>
              ))}
            </div>
          </div>
          <div className="p-3 bg-purple-50 text-purple-500 rounded-2xl">
            <Sliders className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Model Accuracy Score */}
        <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 flex items-center justify-between hover:shadow-md transition-shadow">
          <div>
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Model Accuracy Score</h3>
            <p className="text-3xl font-extrabold text-emerald-600">98.6%</p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent System Operations Log Component */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 mt-8">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          Recent System Operations Log
        </h3>
        <div className="space-y-4">
          {vaultQuestions.slice(0, 3).map((q: any, idx: number) => (
            <div key={q.id || idx} className="flex items-start justify-between p-4 hover:bg-slate-50 rounded-xl transition-all border border-slate-100 bg-slate-50/20">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-sm font-semibold text-slate-800 leading-relaxed truncate">
                  <MathText>{cleanLatexString(q.question_text || '')}</MathText>
                </p>
                <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-400">
                  <span>Class: {q.class || '-'}</span>
                  <span>•</span>
                  <span>Subject: {q.subject || '-'}</span>
                  {q.chapter_name && (
                    <>
                      <span>•</span>
                      <span>Chapter: {q.chapter_name}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-bold">
                  {q.stream_selection || '-'}
                </span>
                <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs font-bold">
                  Diff: {q.difficulty || '-'}
                </span>
              </div>
            </div>
          ))}
          {vaultQuestions.length === 0 && (
            <p className="text-sm text-slate-400 italic text-center py-6">
              No operational logs found. Generate questions first.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;
