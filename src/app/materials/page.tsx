"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button.jsx";
import { MATERIAL_CATEGORIES } from "@/lib/db";

interface Material {
  id: string;
  name: string;
  category: string;
  brand: string | null;
  model: string | null;
  unit: string;
  price: number;
  specs: string | null;
}

export default function MaterialsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("全部");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    category: "摄像头",
    brand: "",
    model: "",
    unit: "个",
    price: "",
    specs: "",
  });

  useEffect(() => {
    fetchMaterials();
  }, [category, search]);

  async function fetchMaterials() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "全部") params.set("category", category);
      if (search) params.set("search", search);
      const res = await fetch(`/api/materials?${params}`);
      const data = await res.json();
      setMaterials(data);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowForm(false);
        setFormData({
          name: "",
          category: "摄像头",
          brand: "",
          model: "",
          unit: "个",
          price: "",
          specs: "",
        });
        fetchMaterials();
      }
    } catch (error) {
      console.error("Failed to create:", error);
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">素材库管理</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "取消" : "添加素材"}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="材料名称 *"
              className="border rounded px-3 py-2"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <select
              className="border rounded px-3 py-2"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {MATERIAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="品牌"
              className="border rounded px-3 py-2"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
            />
            <input
              type="text"
              placeholder="型号"
              className="border rounded px-3 py-2"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            />
            <input
              type="text"
              placeholder="单位"
              className="border rounded px-3 py-2"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            />
            <input
              type="number"
              placeholder="单价 *"
              step="0.01"
              className="border rounded px-3 py-2"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="规格参数"
              className="border rounded px-3 py-2 col-span-2"
              value={formData.specs}
              onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
            />
            <Button type="submit" className="col-span-4">
              保存
            </Button>
          </form>
        </div>
      )}

      <div className="flex gap-4 mb-4">
        <select
          className="border rounded px-3 py-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="全部">全部分类</option>
          {MATERIAL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="搜索名称、品牌、型号..."
          className="border rounded px-3 py-2 flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">加载中...</div>
      ) : materials.length === 0 ? (
        <div className="text-center py-8 text-gray-500">暂无素材，点击添加</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  名称
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  分类
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  品牌
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">
                  型号
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">
                  单价
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">
                  单位
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {materials.map((m) => (
                <tr key={m.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{m.name}</td>
                  <td className="px-4 py-3 text-gray-600">{m.category}</td>
                  <td className="px-4 py-3 text-gray-600">{m.brand || "-"}</td>
                  <td className="px-4 py-3 text-gray-600">{m.model || "-"}</td>
                  <td className="px-4 py-3 text-right">¥{m.price.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-gray-600">{m.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
