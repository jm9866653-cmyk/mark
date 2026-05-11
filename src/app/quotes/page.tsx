"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button.jsx";
import { MATERIAL_CATEGORIES, QUOTE_STATUS } from "@/lib/db";

interface Material {
  id: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  unit: string;
  price: number;
}

interface QuoteItem {
  materialId: string;
  material: Material;
  quantity: number;
  unitPrice: number;
  discount: number;
  lineTotal: number;
}

interface Quote {
  id: string;
  quoteNumber: string;
  clientName: string;
  projectName: string;
  subtotal: number;
  marginRate: number;
  margin: number;
  total: number;
  status: string;
  items: QuoteItem[];
  createdAt: string;
}

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState("全部");
  const [formData, setFormData] = useState({
    clientName: "",
    projectName: "",
    marginRate: 15,
  });
  const [selectedItems, setSelectedItems] = useState<QuoteItem[]>([]);

  useEffect(() => {
    fetchQuotes();
    fetchMaterials();
  }, [statusFilter]);

  async function fetchQuotes() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "全部") params.set("status", statusFilter);
      const res = await fetch(`/api/quotes?${params}`);
      const data = await res.json();
      setQuotes(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMaterials() {
    try {
      const res = await fetch("/api/materials");
      const data = await res.json();
      setMaterials(data);
    } catch (error) {
      console.error("Failed to fetch materials:", error);
    }
  }

  function addItem(material: Material) {
    const existing = selectedItems.find((i) => i.materialId === material.id);
    if (existing) {
      setSelectedItems(
        selectedItems.map((i) =>
          i.materialId === material.id
            ? { ...i, quantity: i.quantity + 1, lineTotal: (i.quantity + 1) * i.unitPrice * (1 - i.discount / 100) }
            : i
        )
      );
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          materialId: material.id,
          material,
          quantity: 1,
          unitPrice: material.price,
          discount: 0,
          lineTotal: material.price,
        },
      ]);
    }
  }

  function updateItemQuantity(materialId: string, quantity: number) {
    if (quantity < 1) return;
    setSelectedItems(
      selectedItems.map((i) =>
        i.materialId === materialId
          ? { ...i, quantity, lineTotal: quantity * i.unitPrice * (1 - i.discount / 100) }
          : i
      )
    );
  }

  function removeItem(materialId: string) {
    setSelectedItems(selectedItems.filter((i) => i.materialId !== materialId));
  }

  function calculateTotals() {
    const subtotal = selectedItems.reduce((sum, i) => sum + i.lineTotal, 0);
    const margin = subtotal * (formData.marginRate / 100);
    const total = subtotal + margin;
    return { subtotal, margin, total };
  }

  async function handleCreateQuote(e: React.FormEvent) {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert("请添加报价项目");
      return;
    }

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: formData.clientName,
          projectName: formData.projectName,
          marginRate: formData.marginRate / 100,
          items: selectedItems.map((i) => ({
            materialId: i.materialId,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            discount: i.discount,
          })),
        }),
      });

      if (res.ok) {
        setShowCreate(false);
        setFormData({ clientName: "", projectName: "", marginRate: 15 });
        setSelectedItems([]);
        fetchQuotes();
      }
    } catch (error) {
      console.error("Failed to create quote:", error);
    }
  }

  const { subtotal, margin, total } = calculateTotals();
  const categories = [...new Set(materials.map((m) => m.category))];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">报价管理</h1>
        <Button onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? "取消" : "新建报价"}
        </Button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <form onSubmit={handleCreateQuote}>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <input
                type="text"
                placeholder="客户名称 *"
                className="border rounded px-3 py-2"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="项目名称 *"
                className="border rounded px-3 py-2"
                value={formData.projectName}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                required
              />
              <div className="flex items-center gap-2">
                <span className="text-gray-600">利润率:</span>
                <input
                  type="number"
                  className="border rounded px-3 py-2 w-20"
                  value={formData.marginRate}
                  onChange={(e) => setFormData({ ...formData, marginRate: Number(e.target.value) })}
                  min="0"
                  max="100"
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
              <div className="border rounded p-4 max-h-96 overflow-y-auto">
                <h3 className="font-medium mb-3">选择材料</h3>
                {categories.map((cat) => (
                  <div key={cat} className="mb-4">
                    <h4 className="text-sm text-gray-500 mb-2">{cat}</h4>
                    <div className="space-y-1">
                      {materials
                        .filter((m) => m.category === cat)
                        .map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => addItem(m)}
                            className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 text-sm"
                          >
                            <div>{m.name}</div>
                            <div className="text-gray-500 text-xs">
                              ¥{m.price}/{m.unit}
                            </div>
                          </button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="col-span-2 border rounded p-4">
                <h3 className="font-medium mb-3">已选项目</h3>
                {selectedItems.length === 0 ? (
                  <div className="text-gray-400 text-center py-8">点击左侧材料添加</div>
                ) : (
                  <>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-500">
                          <th className="pb-2">材料</th>
                          <th className="pb-2">单价</th>
                          <th className="pb-2">数量</th>
                          <th className="pb-2">折扣%</th>
                          <th className="pb-2 text-right">小计</th>
                          <th className="pb-2"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedItems.map((item) => (
                          <tr key={item.materialId} className="border-t">
                            <td className="py-2">{item.material.name}</td>
                            <td className="py-2">¥{item.unitPrice}</td>
                            <td className="py-2">
                              <input
                                type="number"
                                className="w-16 border rounded px-2 py-1"
                                value={item.quantity}
                                onChange={(e) =>
                                  updateItemQuantity(item.materialId, Number(e.target.value))
                                }
                                min="1"
                              />
                            </td>
                            <td className="py-2">{item.discount}</td>
                            <td className="py-2 text-right">¥{item.lineTotal.toFixed(2)}</td>
                            <td className="py-2">
                              <button
                                type="button"
                                onClick={() => removeItem(item.materialId)}
                                className="text-red-500 hover:text-red-700"
                              >
                                删除
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="mt-4 pt-4 border-t space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">小计</span>
                        <span>¥{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">利润 ({formData.marginRate}%)</span>
                        <span>¥{margin.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t">
                        <span>总价</span>
                        <span>¥{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <Button type="submit">生成报价单</Button>
            </div>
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
          {QUOTE_STATUS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : quotes.length === 0 ? (
        <div className="text-center py-8 text-gray-500">暂无报价单</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  报价单号
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  客户
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  项目
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">
                  金额
                </th>
                <th className="px-4 py-3 text-center text-sm font-medium text-gray-600">
                  状态
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  日期
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-sm">{q.quoteNumber}</td>
                  <td className="px-4 py-3">{q.clientName}</td>
                  <td className="px-4 py-3">{q.projectName}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    ¥{q.total.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        q.status === "draft"
                          ? "bg-gray-100 text-gray-600"
                          : q.status === "sent"
                          ? "bg-blue-100 text-blue-600"
                          : q.status === "accepted"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {new Date(q.createdAt).toLocaleDateString("zh-CN")}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => window.open(`/api/quotes/${q.id}`, "_blank")}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      下载PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
