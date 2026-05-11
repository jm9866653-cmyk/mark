"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button.jsx";
import { PROJECT_STATUS } from "@/lib/db";

const STATUS_LABELS: Record<string, string> = {
  pending: "待开工",
  purchasing: "采购中",
  construction: "施工中",
  completed: "已完成",
  cancelled: "已取消",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-gray-100 text-gray-600",
  purchasing: "bg-yellow-100 text-yellow-700",
  construction: "bg-blue-100 text-blue-600",
  completed: "bg-green-100 text-green-600",
  cancelled: "bg-red-100 text-red-600",
};

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  quote: { total: number } | null;
  workLogs: Array<{ hours: number }>;
  payments: Array<{ amount: number; status: string }>;
}

interface WorkLog {
  id: string;
  workerName: string;
  hours: number;
  date: string;
  description: string | null;
}

interface Payment {
  id: string;
  amount: number;
  dueDate: string;
  paidDate: string | null;
  status: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("全部");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showWorkLogs, setShowWorkLogs] = useState(false);
  const [showPayments, setShowPayments] = useState(false);
  const [workLogs, setWorkLogs] = useState<WorkLog[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
  });
  const [workLogForm, setWorkLogForm] = useState({
    workerName: "",
    hours: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  });
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    dueDate: "",
  });

  useEffect(() => {
    fetchProjects();
  }, [statusFilter]);

  async function fetchProjects() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "全部") params.set("status", statusFilter);
      const res = await fetch(`/api/projects?${params}`);
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWorkLogs(projectId: string) {
    try {
      const res = await fetch(`/api/projects/${projectId}/work-logs`);
      const data = await res.json();
      setWorkLogs(data);
    } catch (error) {
      console.error("Failed to fetch work logs:", error);
    }
  }

  async function fetchPayments(projectId: string) {
    try {
      const res = await fetch(`/api/projects/${projectId}/payments`);
      const data = await res.json();
      setPayments(data);
    } catch (error) {
      console.error("Failed to fetch payments:", error);
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowCreate(false);
        setFormData({ name: "", description: "", startDate: "", endDate: "" });
        fetchProjects();
      }
    } catch (error) {
      console.error("Failed to create:", error);
    }
  }

  async function handleCreateWorkLog(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    try {
      const res = await fetch(`/api/projects/${selectedProject.id}/work-logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workLogForm),
      });
      if (res.ok) {
        setWorkLogForm({
          workerName: "",
          hours: "",
          date: new Date().toISOString().split("T")[0],
          description: "",
        });
        fetchWorkLogs(selectedProject.id);
      }
    } catch (error) {
      console.error("Failed to create work log:", error);
    }
  }

  async function handleCreatePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    try {
      const res = await fetch(`/api/projects/${selectedProject.id}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentForm),
      });
      if (res.ok) {
        setPaymentForm({ amount: "", dueDate: "" });
        fetchPayments(selectedProject.id);
      }
    } catch (error) {
      console.error("Failed to create payment:", error);
    }
  }

  function openProjectDetails(project: Project) {
    setSelectedProject(project);
    setShowWorkLogs(false);
    setShowPayments(false);
  }

  function openWorkLogs(project: Project) {
    setSelectedProject(project);
    setShowWorkLogs(true);
    setShowPayments(false);
    fetchWorkLogs(project.id);
  }

  function openPayments(project: Project) {
    setSelectedProject(project);
    setShowWorkLogs(false);
    setShowPayments(true);
    fetchPayments(project.id);
  }

  function getTotalWorkHours(logs: Array<{ hours: number }>) {
    return logs.reduce((sum, log) => sum + log.hours, 0);
  }

  function getTotalPaid(payments: Array<{ amount: number; status: string }>) {
    return payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);
  }

  function getTotalPaymentAmount(payments: Array<{ amount: number }>) {
    return payments.reduce((sum, p) => sum + p.amount, 0);
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">项目管理</h1>
        <Button onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? "取消" : "新建项目"}
        </Button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <form onSubmit={handleCreateProject} className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="项目名称 *"
              className="border rounded px-3 py-2"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              type="date"
              className="border rounded px-3 py-2"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
            <input
              type="text"
              placeholder="项目描述"
              className="border rounded px-3 py-2 col-span-2"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <input
              type="date"
              className="border rounded px-3 py-2"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            />
            <Button type="submit" className="col-span-2">
              创建项目
            </Button>
          </form>
        </div>
      )}

      <div className="flex gap-4 mb-4">
        <select
          className="border rounded px-3 py-2"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="全部">全部状态</option>
          {PROJECT_STATUS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-8 text-gray-500">暂无项目</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold">{p.name}</h3>
                <span className={`px-2 py-1 rounded text-xs ${STATUS_COLORS[p.status]}`}>
                  {STATUS_LABELS[p.status]}
                </span>
              </div>
              {p.description && (
                <p className="text-gray-600 text-sm mb-3">{p.description}</p>
              )}
              <div className="text-sm text-gray-500 space-y-1 mb-3">
                {p.startDate && <div>开工: {new Date(p.startDate).toLocaleDateString("zh-CN")}</div>}
                {p.endDate && <div>完工: {new Date(p.endDate).toLocaleDateString("zh-CN")}</div>}
                {p.quote && <div>合同金额: ¥{p.quote.total.toFixed(2)}</div>}
              </div>
              <div className="flex gap-2 text-sm">
                <button
                  onClick={() => openProjectDetails(p)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  详情
                </button>
                <button
                  onClick={() => openWorkLogs(p)}
                  className="text-green-600 hover:text-green-800"
                >
                  工时 ({getTotalWorkHours(p.workLogs)}h)
                </button>
                <button
                  onClick={() => openPayments(p)}
                  className="text-purple-600 hover:text-purple-800"
                >
                  回款 (¥{getTotalPaid(p.payments)}/{getTotalPaymentAmount(p.payments)})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedProject && (showWorkLogs || showPayments) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold">
                {selectedProject.name} - {showWorkLogs ? "工时记录" : "回款记录"}
              </h2>
              <button
                onClick={() => setSelectedProject(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                关闭
              </button>
            </div>
            <div className="p-4">
              {showWorkLogs && (
                <>
                  <form onSubmit={handleCreateWorkLog} className="grid grid-cols-4 gap-2 mb-4">
                    <input
                      type="text"
                      placeholder="工人姓名"
                      className="border rounded px-2 py-1"
                      value={workLogForm.workerName}
                      onChange={(e) => setWorkLogForm({ ...workLogForm, workerName: e.target.value })}
                      required
                    />
                    <input
                      type="number"
                      placeholder="工时"
                      step="0.5"
                      className="border rounded px-2 py-1"
                      value={workLogForm.hours}
                      onChange={(e) => setWorkLogForm({ ...workLogForm, hours: e.target.value })}
                      required
                    />
                    <input
                      type="date"
                      className="border rounded px-2 py-1"
                      value={workLogForm.date}
                      onChange={(e) => setWorkLogForm({ ...workLogForm, date: e.target.value })}
                      required
                    />
                    <Button type="submit" size="sm">
                      添加
                    </Button>
                  </form>
                  <div className="space-y-2">
                    {workLogs.length === 0 ? (
                      <div className="text-center py-4 text-gray-500">暂无工时记录</div>
                    ) : (
                      workLogs.map((log) => (
                        <div key={log.id} className="flex justify-between items-center py-2 border-b">
                          <div>
                            <div className="font-medium">{log.workerName}</div>
                            <div className="text-sm text-gray-500">
                              {new Date(log.date).toLocaleDateString("zh-CN")}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{log.hours}h</div>
                            {log.description && (
                              <div className="text-sm text-gray-500">{log.description}</div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
              {showPayments && (
                <>
                  <form onSubmit={handleCreatePayment} className="grid grid-cols-2 gap-2 mb-4">
                    <input
                      type="number"
                      placeholder="金额"
                      step="0.01"
                      className="border rounded px-2 py-1"
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                      required
                    />
                    <input
                      type="date"
                      className="border rounded px-2 py-1"
                      value={paymentForm.dueDate}
                      onChange={(e) => setPaymentForm({ ...paymentForm, dueDate: e.target.value })}
                      required
                    />
                    <Button type="submit" size="sm" className="col-span-2">
                      添加回款记录
                    </Button>
                  </form>
                  <div className="space-y-2">
                    {payments.length === 0 ? (
                      <div className="text-center py-4 text-gray-500">暂无回款记录</div>
                    ) : (
                      payments.map((pay) => (
                        <div key={pay.id} className="flex justify-between items-center py-2 border-b">
                          <div>
                            <div className="font-medium">¥{pay.amount.toFixed(2)}</div>
                            <div className="text-sm text-gray-500">
                              到期: {new Date(pay.dueDate).toLocaleDateString("zh-CN")}
                            </div>
                          </div>
                          <div className="text-right">
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                pay.status === "paid"
                                  ? "bg-green-100 text-green-600"
                                  : pay.status === "partial"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {pay.status === "paid" ? "已付" : pay.status === "partial" ? "部分" : "待付"}
                            </span>
                            {pay.paidDate && (
                              <div className="text-sm text-gray-500 mt-1">
                                付款: {new Date(pay.paidDate).toLocaleDateString("zh-CN")}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
