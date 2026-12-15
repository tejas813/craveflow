import { useEffect, useState } from 'react';
import {
  Activity,
  Server,
  CheckCircle2,
  XCircle,
  GitBranch,
  ShieldCheck,
  RefreshCw,
  Box,
  TestTube2,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DevOpsDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadStatus() {
    setLoading(true);
    setError('');
    try {
      const resp = await api.get('/devops/status');
      setData(resp.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'devops_admin') {
      loadStatus();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'devops_admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">DevOps Admin Access Required</h1>
        <p className="text-sm text-slate-500 mt-2">
          Sign in as <span className="font-mono font-bold">devops@craveflow.com</span> to view live microservices health and CI/CD status.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Activity className="w-6 h-6 text-red-600" /> DevOps &amp; Microservices Monitoring
          </h1>
          <p className="text-sm text-slate-500">
            Live service health probes and real CI/CD pipeline telemetry
          </p>
        </div>
        <button
          onClick={loadStatus}
          className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold flex items-center gap-1.5 hover:bg-slate-800"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Telemetry
        </button>
      </div>

      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {loading || !data ? (
        <p className="text-slate-500">Probing microservices...</p>
      ) : (
        <>
          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-xs font-bold text-slate-500 uppercase">Total Microservices</p>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">{data.summary.total_services}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-xs font-bold text-emerald-600 uppercase">Running Services</p>
              <p className="text-3xl font-extrabold text-emerald-600 mt-1">{data.summary.running_services}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-xs font-bold text-red-600 uppercase">Failed Services</p>
              <p className="text-3xl font-extrabold text-red-600 mt-1">{data.summary.failed_services}</p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <p className="text-xs font-bold text-slate-500 uppercase">Overall Health</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1 uppercase">{data.summary.overall_health}</p>
            </div>
          </div>

          {/* Live Microservice Health Grid */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Server className="w-5 h-5 text-orange-600" /> Live Service Health Probes
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {data.services.map((svc) => (
                <div
                  key={svc.name}
                  className={`p-4 rounded-2xl border ${
                    svc.status === 'running' ? 'border-emerald-100 bg-emerald-50/40' : 'border-red-200 bg-red-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{svc.label}</span>
                    {svc.status === 'running' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">DB: {svc.db}</p>
                  <p className="text-xs text-slate-500">Latency: {svc.latency_ms} ms</p>
                </div>
              ))}
            </div>
          </div>

          {/* CI/CD Integrations */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-2">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                <GitBranch className="w-5 h-5 text-orange-600" /> Jenkins Pipeline
              </h3>
              <p className="text-sm text-slate-600">
                Status: <span className="font-bold text-slate-900">{data.ci_cd.jenkins.status}</span>
              </p>
              {data.ci_cd.jenkins.build_number && (
                <p className="text-xs text-slate-500">Latest Build: #{data.ci_cd.jenkins.build_number}</p>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-2">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-orange-600" /> SonarQube Quality Gate
              </h3>
              <p className="text-sm text-slate-600">
                Gate Status: <span className="font-bold text-slate-900">{data.ci_cd.sonarqube.status}</span>
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-2">
              <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                <TestTube2 className="w-5 h-5 text-orange-600" /> Selenium E2E Suite
              </h3>
              <p className="text-sm text-slate-600">
                Status: <span className="font-bold text-slate-900">{data.ci_cd.selenium.status}</span>
              </p>
              {data.ci_cd.selenium.passed !== undefined && (
                <p className="text-xs text-slate-500">
                  Passed: {data.ci_cd.selenium.passed} / Failed: {data.ci_cd.selenium.failed || 0}
                </p>
              )}
            </div>
          </div>

          {/* Docker Images & Deployment History */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                <Box className="w-5 h-5 text-orange-600" /> Docker Image Versions
              </h3>
              {data.ci_cd.docker_images.length === 0 ? (
                <p className="text-sm text-slate-500">No Jenkins build report recorded yet. Run the CI pipeline to populate image tags.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.ci_cd.docker_images.map((img, i) => (
                    <li key={i} className="flex justify-between p-2.5 rounded-xl bg-slate-50">
                      <span className="font-semibold text-slate-800">{img.name}</span>
                      <span className="font-mono text-xs text-slate-600">{img.tag}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <h3 className="font-extrabold text-slate-900 mb-3">Deployment History</h3>
              {data.ci_cd.deployment_history.length === 0 ? (
                <p className="text-sm text-slate-500">No deployments logged from Jenkins yet.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.ci_cd.deployment_history.map((dep, i) => (
                    <li key={i} className="flex justify-between p-2.5 rounded-xl bg-slate-50">
                      <span>Build #{dep.build_number}</span>
                      <span className="font-bold">{dep.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
