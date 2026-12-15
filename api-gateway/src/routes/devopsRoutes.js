const fs = require('fs');
const path = require('path');
const express = require('express');
const axios = require('axios');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const SERVICES = [
  { name: 'api-gateway', label: 'API Gateway', url: null, port: Number(process.env.API_GATEWAY_PORT || 8000) },
  { name: 'user-service', label: 'User Service', url: process.env.USER_SERVICE_URL || 'http://user-service:3001' },
  { name: 'restaurant-service', label: 'Restaurant Service', url: process.env.RESTAURANT_SERVICE_URL || 'http://restaurant-service:3002' },
  { name: 'order-service', label: 'Order Service', url: process.env.ORDER_SERVICE_URL || 'http://order-service:3003' },
  { name: 'payment-service', label: 'Payment Service', url: process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3004' },
  { name: 'delivery-service', label: 'Delivery Service', url: process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3005' },
  { name: 'notification-service', label: 'Notification Service', url: process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006' },
];

async function probeService(svc) {
  if (!svc.url) {
    return {
      name: svc.name,
      label: svc.label,
      status: 'running',
      db: 'n/a',
      latency_ms: 0,
      checked_at: new Date().toISOString(),
    };
  }
  const start = Date.now();
  try {
    const resp = await axios.get(`${svc.url}/health`, { timeout: 2500 });
    return {
      name: svc.name,
      label: svc.label,
      status: resp.data?.status === 'ok' ? 'running' : 'degraded',
      db: resp.data?.db || 'unknown',
      latency_ms: Date.now() - start,
      checked_at: new Date().toISOString(),
    };
  } catch (err) {
    return {
      name: svc.name,
      label: svc.label,
      status: 'failed',
      db: 'unreachable',
      latency_ms: Date.now() - start,
      error: err.message,
      checked_at: new Date().toISOString(),
    };
  }
}

function readStoredPipelineReport() {
  const reportPath = process.env.PIPELINE_REPORT_PATH || path.join('/app/devops-data', 'pipeline-status.json');
  try {
    if (fs.existsSync(reportPath)) {
      const raw = fs.readFileSync(reportPath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('[api-gateway] Could not read pipeline-status.json:', err.message);
  }
  return null;
}

async function fetchJenkinsStatus() {
  const jenkinsUrl = process.env.JENKINS_URL;
  if (!jenkinsUrl) return { configured: false, status: 'not_configured' };
  try {
    const jobName = process.env.JENKINS_JOB_NAME || 'food-ordering-pipeline';
    const headers = {};
    if (process.env.JENKINS_USER && process.env.JENKINS_TOKEN) {
      const creds = Buffer.from(`${process.env.JENKINS_USER}:${process.env.JENKINS_TOKEN}`).toString('base64');
      headers.Authorization = `Basic ${creds}`;
    }
    const resp = await axios.get(`${jenkinsUrl}/job/${jobName}/lastBuild/api/json`, {
      headers,
      timeout: 2500,
    });
    return {
      configured: true,
      status: resp.data.building ? 'IN_PROGRESS' : resp.data.result || 'UNKNOWN',
      build_number: resp.data.number,
      url: resp.data.url,
      timestamp: resp.data.timestamp ? new Date(resp.data.timestamp).toISOString() : null,
    };
  } catch (err) {
    return { configured: true, status: 'unreachable', error: err.message };
  }
}

async function fetchSonarStatus() {
  const sonarUrl = process.env.SONARQUBE_URL;
  if (!sonarUrl) return { configured: false, status: 'not_configured' };
  try {
    const projectKey = process.env.SONAR_PROJECT_KEY || 'food-ordering-microservices';
    const headers = process.env.SONAR_TOKEN ? { Authorization: `Bearer ${process.env.SONAR_TOKEN}` } : {};
    const resp = await axios.get(`${sonarUrl}/api/qualitygates/project_status?projectKey=${projectKey}`, {
      headers,
      timeout: 2500,
    });
    return {
      configured: true,
      status: resp.data?.projectStatus?.status || 'UNKNOWN',
      conditions: resp.data?.projectStatus?.conditions || [],
    };
  } catch (err) {
    return { configured: true, status: 'unreachable', error: err.message };
  }
}

router.get('/status', requireAuth, requireRole('devops_admin'), async (_req, res) => {
  const [services, jenkinsLive, sonarLive] = await Promise.all([
    Promise.all(SERVICES.map(probeService)),
    fetchJenkinsStatus(),
    fetchSonarStatus(),
  ]);

  const storedReport = readStoredPipelineReport();
  const runningCount = services.filter((s) => s.status === 'running').length;
  const failedCount = services.filter((s) => s.status === 'failed').length;

  res.json({
    summary: {
      total_services: services.length,
      running_services: runningCount,
      failed_services: failedCount,
      overall_health: failedCount === 0 ? 'healthy' : runningCount > 0 ? 'degraded' : 'critical',
    },
    services,
    ci_cd: {
      jenkins: storedReport?.jenkins || jenkinsLive,
      sonarqube: storedReport?.sonarqube || sonarLive,
      selenium: storedReport?.selenium || { status: 'no_report_yet' },
      docker_images: storedReport?.docker_images || [],
      deployment_history: storedReport?.deployment_history || [],
    },
    checked_at: new Date().toISOString(),
  });
});

router.post('/pipeline-report', (req, res) => {
  const expectedKey = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';
  if (req.headers['x-internal-key'] !== expectedKey) {
    return res.status(403).json({ error: 'Forbidden: invalid internal key' });
  }
  const reportPath = process.env.PIPELINE_REPORT_PATH || path.join('/app/devops-data', 'pipeline-status.json');
  try {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, JSON.stringify({ ...req.body, updated_at: new Date().toISOString() }, null, 2));
    return res.json({ saved: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
