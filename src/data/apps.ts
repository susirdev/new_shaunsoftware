export interface StudioApp {
  /** 应用中文名 */
  name: string;
  /** 应用英文名 */
  english: string;
  /** 首页卡片上的一句话介绍 */
  description: string;
  /** 当前阶段，和 App Store 的真实状态保持一致 */
  status: string;
  /** 应用图标，放在 public 目录下 */
  icon: string;
  /** 首页卡片的像素场景图 */
  art: string;
  artAlt: string;
  /** 产品详情页；新增应用时可以换成独立路径 */
  href: string;
  /** 应用版本（显示在首页状态旁，可省略） */
  version?: string;
}

/**
 * 新增应用时，只需往这里加一项，并在 public/images 放入图标与场景图。
 * 首页会自动渲染应用卡片；独立产品页可以放在 src/pages/<slug>/index.astro。
 */
export const apps: StudioApp[] = [
  {
    name: "命运之旅",
    english: "DestinyFlight",
    description:
      "把生日或纪念日变成一个号码，找出与它同号的真实航班和列车，看看这一天能带你去哪里。",
    status: "iOS · 即将上架",
    version: "1.0.0",
    icon: "/images/app-icon.png",
    art: "/images/travel.png",
    artAlt: "命运之旅像素插画：飞机飞过金色落日与山丘，一列火车驶过高架桥",
    href: "/destinyflight/",
  },
];
