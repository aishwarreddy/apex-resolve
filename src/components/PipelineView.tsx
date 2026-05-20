/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState } from "react";
import { Deployment, PipelineStage, GitHubRepo, JenkinsBuild } from "../types";
import { GitPullRequest, Clock, User, CheckCircle2, XCircle, Loader2, Play, CornerDownRight, ChevronDown, ChevronUp, RotateCcw, Eye, GitBranch, ExternalLink, AlertCircle, SkipForward, Hammer } from "lucide-react";

interface PipelineViewProps {
  deployments: Deployment[];
  githubRepos: GitHubRepo[];
  jenkinsBuilds: JenkinsBuild[];
  onTriggerDeploy: (repo: string) => void;
  onRollback: (id: string) => void;
}

const stageIcon = (s: PipelineStage["status"]) => {
  if (s === "success") return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
  if (s === "failed") return <XCircle className="w-3.5 h-3.5 text-red-400" />;
  if (s === "in-progress") return <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin" />;
  if (s === "skipped") return <SkipForward className="w-3.5 h-3.5 text-zinc-500" />;
  return <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-600" />;
};

export default function PipelineView({ deployments, githubRepos, jenkinsBuilds, onTriggerDeploy, onRollback }: PipelineViewProps) {
  const [expandedDeploy, setExpandedDeploy] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"deployments" | "github" | "jenkins">("deployments");

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">CI/CD Pipeline</h1>
          <p className="text-[var(--ink-muted)] text-sm">Deployment management, build monitoring, and version control integration.</p>
        </div>
        <button onClick={() => onTriggerDeploy("apex-resolve-ui")} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:brightness-110 transition-all shadow-lg shadow-red-500/20 shrink-0">
          <Play className="w-3.5 h-3.5 fill-current" /> Trigger Build
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 bg-[var(--panel)] p-1 rounded-xl border border-[var(--border)] w-fit">
        {(["deployments", "github", "jenkins"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveSubTab(tab)} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${activeSubTab === tab ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"}`}>
            {tab === "github" ? "GitHub" : tab === "jenkins" ? "Jenkins" : "Deployments"}
          </button>
        ))}
      </div>

      {/* Deployments Tab */}
      {activeSubTab === "deployments" && (
        <div className="flex flex-col gap-4">
          {deployments.map(d => (
            <div key={d.id} className="rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all overflow-hidden">
              <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2.5 rounded-xl ${d.status === "success" ? "bg-emerald-500/10 text-emerald-400" : d.status === "failed" ? "bg-red-500/10 text-red-400" : d.status === "rolled-back" ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400"}`}>
                    {d.status === "success" ? <CheckCircle2 className="w-5 h-5" /> : d.status === "failed" ? <XCircle className="w-5 h-5" /> : d.status === "rolled-back" ? <RotateCcw className="w-5 h-5" /> : <Loader2 className="w-5 h-5 animate-spin" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-bold text-sm flex items-center gap-1.5"><GitPullRequest className="w-3.5 h-3.5 text-[var(--accent)]" />{d.repo}</span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-white/5 border border-[var(--border)] text-[var(--ink-muted)] font-mono">{d.id}</span>
                      {d.status === "rolled-back" && <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold uppercase">Rolled Back</span>}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1"><CornerDownRight className="w-3 h-3" /><span className="font-mono text-[var(--ink)]">{d.branch}</span></p>
                    {d.commitMessage && <p className="text-[10px] text-[var(--ink-muted)] mt-1 italic">"{d.commitMessage}"</p>}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-end gap-1 text-right">
                    <div className="flex items-center gap-1.5 text-xs"><User className="w-3 h-3 text-[var(--ink-muted)]" />{d.author}</div>
                    <div className="text-[9px] text-[var(--ink-muted)] flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(d.timestamp).toLocaleString()}</div>
                    {d.duration && <span className="text-[9px] text-[var(--ink-muted)]">Duration: {d.duration}</span>}
                  </div>
                  <div className="flex gap-2">
                    {d.status === "failed" && <button onClick={() => onRollback(d.id)} className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-[9px] font-bold uppercase hover:bg-red-500/10 transition-all">Rollback</button>}
                    {d.pipeline && (
                      <button onClick={() => setExpandedDeploy(expandedDeploy === d.id ? null : d.id)} className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-[9px] font-bold uppercase hover:border-[var(--ink)] transition-all flex items-center gap-1">
                        <Eye className="w-3 h-3" /> Pipeline {expandedDeploy === d.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Pipeline Stages */}
              {expandedDeploy === d.id && d.pipeline && (
                <div className="px-5 pb-5 border-t border-[var(--border)] pt-4">
                  <div className="flex items-center gap-1 overflow-x-auto pb-2">
                    {d.pipeline.map((stage, i) => (
                      <div key={i} className="flex items-center gap-1 shrink-0">
                        <div className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[10px] font-bold ${stage.status === "success" ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400" : stage.status === "failed" ? "bg-red-500/5 border-red-500/20 text-red-400" : stage.status === "in-progress" ? "bg-blue-500/5 border-blue-500/20 text-blue-400" : stage.status === "skipped" ? "bg-zinc-500/5 border-zinc-500/20 text-zinc-500" : "bg-white/[0.02] border-[var(--border)] text-[var(--ink-muted)]"}`}>
                          {stageIcon(stage.status)}
                          <span>{stage.name}</span>
                          {stage.duration && <span className="text-[8px] opacity-60">{stage.duration}</span>}
                        </div>
                        {i < d.pipeline!.length - 1 && <div className="w-4 h-px bg-[var(--border)]" />}
                      </div>
                    ))}
                  </div>
                  {d.pipeline.filter(s => s.logs).map((stage, i) => (
                    <div key={i} className="mt-3 p-3 rounded-lg bg-black/30 border border-[var(--border)] font-mono text-[10px] text-red-300">
                      <div className="text-[9px] text-[var(--ink-muted)] mb-2 font-bold uppercase">{stage.name} Output:</div>
                      {stage.logs!.map((line, j) => <div key={j} className={line.startsWith("FAIL") || line.startsWith("POST-DEPLOY") ? "text-red-400 font-bold" : ""}>{line || "\u00A0"}</div>)}
                    </div>
                  ))}
                </div>
              )}

              {d.status === "in-progress" && (
                <div className="mx-5 mb-5 h-1.5 bg-[var(--bg)] rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite] rounded-full" style={{ width: "45%" }} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* GitHub Tab */}
      {activeSubTab === "github" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {githubRepos.map(repo => (
            <div key={repo.name} className="p-5 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 rounded-lg bg-white/5"><GitBranch className="w-4 h-4 text-[var(--accent)]" /></div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold">{repo.name}</h3>
                  <p className="text-[9px] text-[var(--ink-muted)] font-mono">{repo.fullName}</p>
                </div>
                <a href={repo.url} target="_blank" rel="noopener" className="p-1.5 rounded-lg hover:bg-white/5 text-[var(--ink-muted)]"><ExternalLink className="w-3.5 h-3.5" /></a>
              </div>
              <div className="flex gap-4 text-[10px] text-[var(--ink-muted)]">
                <span className="flex items-center gap-1"><GitBranch className="w-3 h-3" />{repo.defaultBranch}</span>
                <span className="flex items-center gap-1"><GitPullRequest className="w-3 h-3 text-blue-400" />{repo.openPRs} PRs</span>
                <span className="flex items-center gap-1"><AlertCircle className="w-3 h-3 text-amber-400" />{repo.openIssues} Issues</span>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
                <span className="text-[9px] text-[var(--ink-muted)]">Last push: {new Date(repo.lastPush).toLocaleString()}</span>
                <button onClick={() => onTriggerDeploy(repo.name)} className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-[9px] font-bold hover:brightness-110 transition-all flex items-center gap-1"><Play className="w-3 h-3" /> Deploy</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Jenkins Tab */}
      {activeSubTab === "jenkins" && (
        <div className="flex flex-col gap-3">
          {jenkinsBuilds.map(build => (
            <div key={build.id} className="p-4 rounded-2xl bg-[var(--panel)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-all flex items-center gap-4">
              <div className={`p-2 rounded-lg ${build.status === "success" ? "bg-emerald-500/10 text-emerald-400" : build.status === "failed" ? "bg-red-500/10 text-red-400" : build.status === "building" ? "bg-blue-500/10 text-blue-400" : "bg-zinc-500/10 text-zinc-400"}`}>
                {build.status === "success" ? <CheckCircle2 className="w-4 h-4" /> : build.status === "failed" ? <XCircle className="w-4 h-4" /> : build.status === "building" ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs">{build.jobName}</span>
                  <span className="text-[9px] font-mono text-[var(--ink-muted)]">#{build.buildNumber}</span>
                </div>
                <div className="flex gap-3 mt-1 text-[9px] text-[var(--ink-muted)]">
                  <span className="flex items-center gap-1"><Hammer className="w-3 h-3" />{build.triggeredBy}</span>
                  <span>{build.duration}</span>
                </div>
              </div>
              <span className="text-[9px] text-[var(--ink-muted)]">{new Date(build.timestamp).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
