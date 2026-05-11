export const MATERIAL_CATEGORIES = [
  "摄像头",
  "硬盘录像机",
  "交换机",
  "网线",
  "光纤",
  "光纤收发器",
  "门禁设备",
  "考勤机",
  "可视对讲",
  "显示屏",
  "线管",
  "电源",
  "其他",
] as const;

export const UNIT_OPTIONS = ["个", "台", "套", "米", "卷", "箱", "批"] as const;

export const QUOTE_STATUS = ["draft", "sent", "accepted", "rejected"] as const;

export const PROJECT_STATUS = [
  "pending",
  "purchasing",
  "construction",
  "completed",
  "cancelled",
] as const;

export const PAYMENT_STATUS = ["pending", "partial", "paid", "overdue"] as const;
