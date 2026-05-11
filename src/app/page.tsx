import Link from "next/link";
import { Button } from "@/components/ui/button.jsx";

export default function HomePage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">欢迎使用弱电工程报价系统</h1>
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">快速报价</h2>
          <p className="text-gray-600 text-sm mb-4">
            选择设备型号，自动生成清单和报价单
          </p>
          <Link href="/quotes">
            <Button>进入报价</Button>
          </Link>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">素材库管理</h2>
          <p className="text-gray-600 text-sm mb-4">
            维护设备、线材、价格等常用素材
          </p>
          <Link href="/materials">
            <Button variant="outline">管理素材</Button>
          </Link>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-2">项目管理</h2>
          <p className="text-gray-600 text-sm mb-4">
            跟踪施工进度、记录工时、回款
          </p>
          <Link href="/projects">
            <Button variant="outline">查看项目</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
