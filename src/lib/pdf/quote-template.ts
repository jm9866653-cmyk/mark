export function generateQuoteHTML(quote: {
  quoteNumber: string;
  clientName: string;
  projectName: string;
  items: Array<{
    material: { name: string; brand: string | null | undefined; model: string | null | undefined; unit: string };
    quantity: number;
    unitPrice: number;
    discount: number;
    lineTotal: number;
  }>;
  subtotal: number;
  marginRate: number;
  margin: number;
  total: number;
  createdAt: string;
  validUntil?: string;
  companyName?: string | null;
  companyAddress?: string | null;
  companyPhone?: string | null;
}) {
  const validUntil = quote.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("zh-CN");

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: "Microsoft YaHei", "SimHei", sans-serif; font-size: 14px; color: #333; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 2px solid #1a73e8; padding-bottom: 20px; }
  .company-name { font-size: 24px; font-weight: bold; color: #1a73e8; }
  .company-info { text-align: right; font-size: 12px; color: #666; line-height: 1.8; }
  .title { text-align: center; font-size: 22px; font-weight: bold; margin: 20px 0; color: #333; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; background: #f8f9fa; padding: 15px; border-radius: 5px; }
  .info-item { display: flex; }
  .info-label { font-weight: bold; width: 80px; }
  table { width: 100%; border-collapse: collapse; margin: 20px 0; }
  th { background: #1a73e8; color: white; padding: 12px 8px; text-align: left; font-weight: normal; }
  th:nth-child(3), th:nth-child(4), th:nth-child(5), th:nth-child(6) { text-align: right; }
  td { padding: 10px 8px; border-bottom: 1px solid #eee; }
  td:nth-child(3), td:nth-child(4), td:nth-child(5), td:nth-child(6) { text-align: right; }
  tr:nth-child(even) { background: #f8f9fa; }
  .totals { margin-top: 20px; text-align: right; }
  .totals-row { display: flex; justify-content: flex-end; margin: 8px 0; }
  .totals-label { width: 120px; text-align: right; padding-right: 20px; color: #666; }
  .totals-value { width: 120px; text-align: right; }
  .total-final { font-size: 20px; font-weight: bold; color: #1a73e8; border-top: 2px solid #1a73e8; padding-top: 10px; margin-top: 10px; }
  .terms { margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 5px; }
  .terms h3 { font-size: 14px; margin-bottom: 10px; color: #333; }
  .terms p { font-size: 12px; color: #666; line-height: 1.8; }
  .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company-name">${quote.companyName || "弱电工程报价系统"}</div>
    </div>
    <div class="company-info">
      ${quote.companyAddress ? `<div>地址: ${quote.companyAddress}</div>` : ""}
      ${quote.companyPhone ? `<div>电话: ${quote.companyPhone}</div>` : ""}
      <div>报价单号: ${quote.quoteNumber}</div>
      <div>报价日期: ${new Date(quote.createdAt).toLocaleDateString("zh-CN")}</div>
      <div>有效期至: ${validUntil}</div>
    </div>
  </div>

  <div class="title">报价单</div>

  <div class="info-grid">
    <div class="info-item">
      <span class="info-label">客户名称:</span>
      <span>${quote.clientName}</span>
    </div>
    <div class="info-item">
      <span class="info-label">项目名称:</span>
      <span>${quote.projectName}</span>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:5%">序号</th>
        <th>材料名称</th>
        <th>品牌/型号</th>
        <th>单位</th>
        <th>数量</th>
        <th>单价</th>
        <th>折扣%</th>
        <th>小计</th>
      </tr>
    </thead>
    <tbody>
      ${quote.items.map((item, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${item.material.name}</td>
          <td>${item.material.brand || ""} ${item.material.model || ""}</td>
          <td>${item.material.unit}</td>
          <td>${item.quantity}</td>
          <td>¥${item.unitPrice.toFixed(2)}</td>
          <td>${item.discount}%</td>
          <td>¥${item.lineTotal.toFixed(2)}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row">
      <span class="totals-label">材料合计:</span>
      <span class="totals-value">¥${quote.subtotal.toFixed(2)}</span>
    </div>
    <div class="totals-row">
      <span class="totals-label">利润率 (${(quote.marginRate * 100).toFixed(0)}%):</span>
      <span class="totals-value">¥${quote.margin.toFixed(2)}</span>
    </div>
    <div class="totals-row total-final">
      <span class="totals-label">总报价:</span>
      <span class="totals-value">¥${quote.total.toFixed(2)}</span>
    </div>
  </div>

  <div class="terms">
    <h3>报价条款</h3>
    <p>1. 本报价有效期为${validUntil}，过期后价格可能有所调整。</p>
    <p>2. 报价含税，税率按国家规定执行。</p>
    <p>3. 施工周期根据实际工程量确定。</p>
    <p>4. 付款方式：预付30%，完工后付清余款。</p>
    <p>5. 如有疑问请联系我公司洽谈。</p>
  </div>

  <div class="footer">
    <p>本报价单由弱电工程报价管理系统生成</p>
  </div>
</body>
</html>
`;
}
