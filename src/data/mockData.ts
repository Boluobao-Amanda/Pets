import type {
  MembershipTier,
  MoodboardInspiration,
  Order,
  Product,
  ProductCategory,
  Testimonial,
} from '../types';

export const productCategories: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: '全系列' },
  { id: 'daily', label: '宠物日常' },
  { id: 'decor', label: '家居软装' },
  { id: 'art', label: '艺术收藏' },
];

export const productCatalog: Product[] = [
  {
    id: 'celestial-collar',
    name: '星尘定制项圈',
    category: 'daily',
    description: '使用植鞣皮和太空绳材结合的项圈，可在行走时呈现微光，搭配个性字体雕刻。',
    priceRange: '¥2,800 - ¥6,600',
    basePrice: 2800,
    currency: 'CNY',
    leadTime: '21 天交付',
    heroImage:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80',
    tags: ['日常用品', '植鞣皮', '夜行保护'],
    craftsmanship: '京都手工染色 + 瑞士微型扣具',
    customization: {
      baseMaterials: ['植鞣皮', '纯素皮革', '高亮丝绳'],
      palette: ['#030712', '#6b21a8', '#fb7185', '#fcd34d'],
      accentPalette: ['#a3e635', '#67e8f9', '#c084fc', '#facc15'],
      finishes: ['哑光', '镜面', '细腻拉丝'],
      patterns: ['星轨刻纹', '流星点缀', '定制星座'],
      personalizationFields: ['宠物姓名', '守护星', '紧急联系方式'],
      sizes: ['XS', 'S', 'M', 'L'],
    },
    inspiration: '灵感来自午夜遛弯时的星轨，用线性光纤勾勒出宠物的专属轨迹。',
  },
  {
    id: 'atelier-daybed',
    name: '香氛云朵宠物榻',
    category: 'decor',
    description: '三层云朵泡沫包裹香氛芯的休憩榻，支持布料拼接、靠包刺绣与香氛润饰。',
    priceRange: '¥9,800 - ¥18,000',
    basePrice: 9800,
    currency: 'CNY',
    leadTime: '30 天交付',
    heroImage:
      'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=800&q=80',
    tags: ['家居软装', '低过敏', '香氛疗愈'],
    craftsmanship: '意大利防螨面料 + 可替换式模组',
    customization: {
      baseMaterials: ['羊毛呢', '厚感亚麻', '西藏羊绒', '定制科技布'],
      palette: ['#0f172a', '#155e75', '#fde68a', '#f8fafc'],
      accentPalette: ['#fda4af', '#f97316', '#bef264', '#38bdf8'],
      finishes: ['柔雾触感', '丝绒质感', '陶瓷光泽'],
      patterns: ['几何镶嵌', '云雾渲染', '东方纹样'],
      personalizationFields: ['家族徽章', '宠物寝居故事', '香氛配方'],
      sizes: ['90cm', '110cm', '140cm'],
    },
    inspiration: '结合香氛疗愈与软装艺术，为宠物与主人的公共空间打造静谧呼吸感。',
  },
  {
    id: 'gallery-portrait',
    name: '艺术馆级宠物肖像',
    category: 'art',
    description: '与驻馆艺术家联合创作的高定肖像，支持材质拼接、金属叶点缀与数字孪生档案。',
    priceRange: '¥18,000 - ¥55,000',
    basePrice: 18000,
    currency: 'CNY',
    leadTime: '45 天交付',
    heroImage:
      'https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?auto=format&fit=crop&w=800&q=80',
    tags: ['艺术收藏', '全球邮寄', '限量'],
    craftsmanship: '油画 + 数字雕塑融合，多层封存保护',
    customization: {
      baseMaterials: ['油画布', '胡桃木板', '手工宣纸', '金属复合基底'],
      palette: ['#1c1917', '#fda4af', '#d97706', '#cbd5f5'],
      accentPalette: ['#facc15', '#a855f7', '#ec4899', '#5eead4'],
      finishes: ['博物馆级上光', '局部金箔', '晶透封层'],
      patterns: ['星云晕染', '浮雕纹理', '墨韵留白'],
      personalizationFields: ['故事脚本', '艺术家寄语', '作品证书编号'],
      sizes: ['60x80cm', '80x120cm', '定制比例'],
    },
    inspiration: '记录宠物的仪式感瞬间，提供实体收藏与数字孪生的双重体验。',
  },
  {
    id: 'avant-capsule',
    name: '游牧生活胶囊套件',
    category: 'daily',
    description: '包含便携餐具、车载垫与移动香氛的出行组合，强调轻量与可快速折叠收纳。',
    priceRange: '¥5,200 - ¥9,200',
    basePrice: 5200,
    currency: 'CNY',
    leadTime: '18 天交付',
    heroImage:
      'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80',
    tags: ['出行礼遇', '多场景', '快装结构'],
    craftsmanship: '德国磁吸铰链 + 冷压耐磨面料',
    customization: {
      baseMaterials: ['防水帆布', '可水洗皮', '3D 透气网'],
      palette: ['#111827', '#1e3a8a', '#fbbf24', '#fef3c7'],
      accentPalette: ['#22d3ee', '#c026d3', '#4ade80', '#f472b6'],
      finishes: ['防滑颗粒', '金属漫反射', '磨砂触感'],
      patterns: ['地貌分区', '经纬网格', '手绘旅行印章'],
      personalizationFields: ['旅程标签', '宠物口味偏好', '紧急照护卡'],
      sizes: ['单宠物', '双宠物', '可扩展'],
    },
    inspiration: '灵感来自游牧部族的折叠帐，强调轻盈与多场景切换。',
  },
];

export const membershipTiers: MembershipTier[] = [
  {
    id: 'atelier',
    name: 'Atelier 会员',
    description: '快速打样与常规托管服务，适合首次体验定制流程的家庭。',
    fee: '¥980/年',
    perks: ['双次快速打样权', '官方素材库开放', '定制顾问工作日在线'],
    madeToOrderWindow: '下单后 30 分钟内可撤单或修改图稿',
    concierge: 'WeChat 私域顾问',
  },
  {
    id: 'couture',
    name: 'Couture 会员',
    description: '更高优先级与艺术家一对一沟通通道。',
    fee: '¥3,680/年',
    perks: ['季度巡回鉴赏', '艺术家连线', '备用作品托管与保险'],
    madeToOrderWindow: '72 小时内可申请工坊驻留体验',
    concierge: '24/7 Lifestyle Specialist',
  },
  {
    id: 'heritage',
    name: 'Heritage 私享',
    description: '家族典藏计划，绑定宠物血统档案与多作品年框架。',
    fee: '定制报价',
    perks: ['家族封存柜', '国际物流协调', '专属工坊驻留'],
    madeToOrderWindow: '全年预约档期，支持跨城快闪采集',
    concierge: '驻地设计总监',
  },
];

export const moodboards: MoodboardInspiration[] = [
  {
    id: 'lunar-silk',
    title: '月下丝鸣',
    palette: ['#0f172a', '#e2e8f0', '#f1f5f9', '#cbd5f5'],
    description: '夜色 + 丝绸高光，适合精致派宠物出行系列。',
  },
  {
    id: 'desert-bloom',
    title: '旷野绽放',
    palette: ['#7c2d12', '#f97316', '#fed7aa', '#292524'],
    description: '暖土与矿物色块，强调冒险精神。',
  },
  {
    id: 'aurora-atelier',
    title: '极光工坊',
    palette: ['#0f172a', '#2563eb', '#22d3ee', '#f472b6'],
    description: '渐变色谱探索高光与镜面材质的交互。',
  },
];

export const testimonials: Testimonial[] = [
  {
    id: '1',
    client: '季然',
    pet: '猫·乌龙',
    quote: '从采集毛色到打样确认的过程像在策展，我们最后收到了实体肖像和数字孪生文件。',
    deliverable: '艺术馆级肖像 + NFT 证书',
  },
  {
    id: '2',
    client: 'MUJI 家族',
    pet: '贵宾犬·Amber',
    quote: '移动胶囊让长途旅程更平稳，香氛芯片也根据 Amber 的情绪调整。',
    deliverable: '游牧生活胶囊套件',
  },
  {
    id: '3',
    client: '玖号艺廊',
    pet: '布偶猫·浮光',
    quote: 'Heritage 方案会为我们保留制作过程的每一次迭代，方便再次复刻或巡展。',
    deliverable: '家族典藏套餐',
  },
];

export const activeOrders: Order[] = [
  {
    id: 'ord-9821',
    reference: 'PL-COUTURE-2025-021',
    productName: '香氛云朵宠物榻',
    previewUrl:
      'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=800&q=80',
    status: 'production',
    stages: [
      { label: '设计确认', description: '材质/香氛配方签核', eta: '已完成' },
      { label: '工坊制作', description: '面料染整 + 手工缝制', eta: '3 天' },
      { label: '质检封存', description: '气味回溯 + 磨损测试', eta: '5 天' },
      { label: '专线物流', description: '温控仓储 + 同城交付', eta: '8 天' },
    ],
    stageIndex: 1,
    logistics: {
      partner: '顺丰艺术品专线',
      trackingCode: 'SF-9988776655',
      lastUpdate: '杭州中心完成气候模拟包装',
    },
  },
  {
    id: 'ord-7788',
    reference: 'PL-ATELIER-2025-008',
    productName: '星尘定制项圈',
    previewUrl:
      'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=800&q=80',
    status: 'quality',
    stages: [
      { label: '设计确认', description: '星座刻线定稿', eta: '已完成' },
      { label: '工坊制作', description: '植鞣皮染色 + 光纤植入', eta: '已完成' },
      { label: '质检封存', description: '防敏测试 + NFC 绑定', eta: '2 天' },
      { label: '专线物流', description: '夜间快递 + 上门调试', eta: '5 天' },
    ],
    stageIndex: 2,
    logistics: {
      partner: '顺丰定制专送',
      trackingCode: 'SF-1122334455',
      lastUpdate: '上海实验室完成光纤亮度校准',
    },
  },
];
