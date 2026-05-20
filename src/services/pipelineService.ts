/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Deployment, PipelineStage, GitHubRepo, JenkinsBuild } from "../types";

// ─── Pipeline Stages ────────────────────────────────────
function generatePipeline(status: Deployment["status"]): PipelineStage[] {
  if (status === "success") {
    return [
      { name: "Checkout", status: "success", duration: "3s" },
      { name: "Install Dependencies", status: "success", duration: "45s" },
      { name: "Lint & Type Check", status: "success", duration: "12s" },
      { name: "Unit Tests", status: "success", duration: "1m 23s" },
      { name: "Build", status: "success", duration: "38s" },
      { name: "Deploy", status: "success", duration: "1m 5s" }
    ];
  }
  if (status === "failed") {
    return [
      { name: "Checkout", status: "success", duration: "3s" },
      { name: "Install Dependencies", status: "success", duration: "47s" },
      { name: "Lint & Type Check", status: "success", duration: "14s" },
      { name: "Unit Tests", status: "failed", duration: "52s", logs: [
        "FAIL src/services/payment.test.ts",
        "  ● PaymentService > processPayment > should handle timeout",
        "    Expected: 'timeout_error'",
        "    Received: undefined",
        "",
        "Test Suites: 1 failed, 14 passed, 15 total",
        "Tests: 2 failed, 87 passed, 89 total"
      ]},
      { name: "Build", status: "skipped" },
      { name: "Deploy", status: "skipped" }
    ];
  }
  if (status === "rolled-back") {
    return [
      { name: "Checkout", status: "success", duration: "3s" },
      { name: "Install Dependencies", status: "success", duration: "44s" },
      { name: "Lint & Type Check", status: "success", duration: "11s" },
      { name: "Unit Tests", status: "success", duration: "1m 18s" },
      { name: "Build", status: "success", duration: "35s" },
      { name: "Deploy", status: "success", duration: "58s" },
      { name: "Health Check", status: "failed", duration: "2m", logs: [
        "POST-DEPLOY HEALTH CHECK FAILED",
        "Endpoint /health returned 503 Service Unavailable",
        "Auto-rollback initiated to v2.3.0"
      ]},
      { name: "Rollback", status: "success", duration: "1m 12s" }
    ];
  }
  // in-progress
  return [
    { name: "Checkout", status: "success", duration: "3s" },
    { name: "Install Dependencies", status: "success", duration: "44s" },
    { name: "Lint & Type Check", status: "success", duration: "13s" },
    { name: "Unit Tests", status: "in-progress" },
    { name: "Build", status: "pending" },
    { name: "Deploy", status: "pending" }
  ];
}

// ─── Deployments ────────────────────────────────────────
export function getMockDeployments(): Deployment[] {
  const now = Date.now();
  return [
    {
      id: "dpl-7a3f", repo: "apex-resolve-ui", branch: "main", status: "success",
      timestamp: now - 1800000, author: "karth",
      commitMessage: "feat: add real-time monitoring dashboard",
      duration: "3m 26s",
      pipeline: generatePipeline("success")
    },
    {
      id: "dpl-9b21", repo: "apex-resolve-api", branch: "hotfix/auth-timeout", status: "failed",
      timestamp: now - 3600000, author: "dev_ops_bot",
      commitMessage: "fix: increase auth token expiry to 24h",
      duration: "2m 59s",
      pipeline: generatePipeline("failed")
    },
    {
      id: "dpl-1c88", repo: "apex-data-lake", branch: "develop", status: "in-progress",
      timestamp: now - 300000, author: "jules",
      commitMessage: "feat: implement data partitioning for query optimization",
      pipeline: generatePipeline("in-progress")
    },
    {
      id: "dpl-4d55", repo: "apex-payment-svc", branch: "release/v1.3", status: "rolled-back",
      timestamp: now - 7200000, author: "karth",
      commitMessage: "release: payment service v1.3.0",
      duration: "5m 48s",
      pipeline: generatePipeline("rolled-back")
    },
    {
      id: "dpl-6e92", repo: "apex-resolve-ui", branch: "feat/notifications", status: "success",
      timestamp: now - 86400000, author: "karth",
      commitMessage: "feat: add push notification support",
      duration: "3m 12s",
      pipeline: generatePipeline("success")
    },
    {
      id: "dpl-2f77", repo: "apex-resolve-api", branch: "main", status: "success",
      timestamp: now - 172800000, author: "jules",
      commitMessage: "chore: upgrade dependencies & security patches",
      duration: "4m 1s",
      pipeline: generatePipeline("success")
    }
  ];
}

// ─── GitHub Repos ───────────────────────────────────────
export function getMockGitHubRepos(): GitHubRepo[] {
  return [
    { name: "apex-resolve-ui", fullName: "apex-team/apex-resolve-ui", url: "https://github.com/apex-team/apex-resolve-ui", defaultBranch: "main", lastPush: Date.now() - 1800000, openPRs: 3, openIssues: 7 },
    { name: "apex-resolve-api", fullName: "apex-team/apex-resolve-api", url: "https://github.com/apex-team/apex-resolve-api", defaultBranch: "main", lastPush: Date.now() - 3600000, openPRs: 5, openIssues: 12 },
    { name: "apex-data-lake", fullName: "apex-team/apex-data-lake", url: "https://github.com/apex-team/apex-data-lake", defaultBranch: "develop", lastPush: Date.now() - 300000, openPRs: 1, openIssues: 4 },
    { name: "apex-payment-svc", fullName: "apex-team/apex-payment-svc", url: "https://github.com/apex-team/apex-payment-svc", defaultBranch: "main", lastPush: Date.now() - 7200000, openPRs: 2, openIssues: 9 }
  ];
}

// ─── Jenkins Builds ─────────────────────────────────────
export function getMockJenkinsBuilds(): JenkinsBuild[] {
  const now = Date.now();
  return [
    { id: "jnk-01", jobName: "apex-ui-pipeline", buildNumber: 142, status: "success", timestamp: now - 1800000, duration: "3m 26s", triggeredBy: "GitHub Push", changes: ["Added dashboard component", "Fixed CSS grid layout"] },
    { id: "jnk-02", jobName: "apex-api-pipeline", buildNumber: 89, status: "failed", timestamp: now - 3600000, duration: "2m 59s", triggeredBy: "GitHub Push", changes: ["Auth timeout fix", "Updated middleware"] },
    { id: "jnk-03", jobName: "apex-data-pipeline", buildNumber: 56, status: "building", timestamp: now - 300000, duration: "--", triggeredBy: "Manual Trigger", changes: ["Data partitioning implementation"] },
    { id: "jnk-04", jobName: "apex-nightly-build", buildNumber: 201, status: "success", timestamp: now - 43200000, duration: "8m 14s", triggeredBy: "Scheduled (cron)", changes: ["Nightly integration tests", "Security scan"] },
    { id: "jnk-05", jobName: "apex-payment-pipeline", buildNumber: 33, status: "aborted", timestamp: now - 7200000, duration: "1m 22s", triggeredBy: "GitHub Push", changes: ["Payment v1.3 release"] }
  ];
}
