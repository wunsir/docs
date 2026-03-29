export type NavRoute = {
  label: string;
  to: string;
  summary: string;
  access?: "all" | "club-admin";
};

export const navRoutes: NavRoute[] = [
  {
    label: "首页",
    to: "/",
    summary: "了解平台定位、使用入口和推荐机制",
  },
  {
    label: "智能测评",
    to: "/quiz",
    summary: "填写偏好问卷，生成画像与推荐依据",
  },
  {
    label: "用户画像",
    to: "/persona",
    summary: "查看兴趣画像、信号雷达与适配方向",
  },
  {
    label: "推荐结果",
    to: "/matches",
    summary: "浏览推荐名单、理由、风险和报名建议",
  },
  {
    label: "社团详情",
    to: "/clubs/robotics-lab",
    summary: "查看社团信息，并带着匹配结果完成报名",
  },
  {
    label: "我的申请",
    to: "/applications",
    summary: "回看报名记录、匹配分和申请状态",
  },
  {
    label: "社团管理",
    to: "/recruiter",
    summary: "查看自己负责社团的候选池、优先级和联系建议",
    access: "club-admin",
  },
];
