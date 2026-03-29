export type NavRoute = {
  label: string;
  to: string;
  summary: string;
};

export const navRoutes: NavRoute[] = [
  {
    label: "首页",
    to: "/",
    summary: "产品定位、演示入口和推荐机制总览",
  },
  {
    label: "智能测评",
    to: "/quiz",
    summary: "填写真实偏好，驱动后续画像与推荐",
  },
  {
    label: "用户画像",
    to: "/persona",
    summary: "把输入转成可解释的画像结论和偏好信号",
  },
  {
    label: "推荐结果",
    to: "/matches",
    summary: "查看 Top 推荐、理由、风险和排序切换",
  },
  {
    label: "社团详情",
    to: "/clubs/robotics-lab",
    summary: "查看社团画像，并把当前匹配快照带去报名",
  },
  {
    label: "我的申请",
    to: "/applications",
    summary: "回看报名记录、匹配分和本地持久化结果",
  },
  {
    label: "社团侧",
    to: "/recruiter",
    summary: "复用报名快照生成候选人池和联系优先级",
  },
];
