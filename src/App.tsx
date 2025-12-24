import { useMemo, useState } from 'react';
import './App.css';
import { SectionHeader } from './components/SectionHeader';
import { brandContact } from './config';
import {
  activeOrders,
  membershipTiers,
  moodboards,
  productCatalog,
  productCategories,
  testimonials,
} from './data/mockData';
import type {
  BespokeBrief,
  CartItem,
  CustomSelections,
  DesignPhase,
  Order,
  OrderStage,
  Product,
  RenderShot,
} from './types';

const designPhases: DesignPhase[] = ['灵感版', '材质原型', '终稿锁定'];
const paymentOptions = [
  {
    id: 'wechat',
    name: '微信支付 · 设计押金',
    description: '绑定企业服务商，实时推送回执',
  },
  { id: 'alipay', name: '支付宝 · 全额支付', description: '支持花呗分期、自动对账' },
  { id: 'wire', name: '对公电汇', description: '适用于 Heritage 套系' },
];

const formatCurrency = (value: number, currency = 'CNY') =>
  new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

const finishPremiumLookup: Record<string, number> = {
  镜面: 0.15,
  哑光: 0.05,
  细腻拉丝: 0.08,
  柔雾触感: 0.06,
  丝绒质感: 0.07,
  陶瓷光泽: 0.12,
  博物馆级上光: 0.18,
  局部金箔: 0.16,
  晶透封层: 0.14,
  防滑颗粒: 0.03,
  金属漫反射: 0.05,
  磨砂触感: 0.04,
};

const patternPremiumLookup: Record<string, number> = {
  星轨刻纹: 0.05,
  流星点缀: 0.04,
  定制星座: 0.08,
  几何镶嵌: 0.05,
  云雾渲染: 0.06,
  东方纹样: 0.07,
  星云晕染: 0.05,
  浮雕纹理: 0.04,
  墨韵留白: 0.06,
  地貌分区: 0.04,
  经纬网格: 0.03,
  手绘旅行印章: 0.05,
};

const sizePremiumRules: { test: (size: string) => boolean; premium: number }[] = [
  { test: (size) => /110cm|140cm|80x120cm|双宠物/i.test(size), premium: 0.12 },
  { test: (size) => /定制比例|可扩展/i.test(size), premium: 0.15 },
];

const calculateConfiguredPrice = (product: Product, selections: CustomSelections) => {
  const finishPremium = finishPremiumLookup[selections.finish] ?? 0.06;
  const patternPremium = patternPremiumLookup[selections.pattern] ?? 0.04;
  const personalizationPremium = selections.personalization.trim().length > 0 ? 0.04 : 0;
  const sizePremium =
    sizePremiumRules.find((rule) => rule.test(selections.size))?.premium ?? 0;
  const multiplier = 1 + finishPremium + patternPremium + personalizationPremium + sizePremium;
  return Math.round(product.basePrice * multiplier);
};

const calculateDeposit = (price: number) => Math.round(price * 0.3);

const getPaymentLabel = (paymentId: string) =>
  paymentOptions.find((option) => option.id === paymentId)?.name ?? '支付方式';

const statusSteps: Order['status'][] = ['design', 'production', 'quality', 'shipping', 'delivered'];

const orderStageTemplate: OrderStage[] = [
  { label: '设计确认', description: '参数锁定与支付确认', eta: '排期中' },
  { label: '工坊制作', description: '材质采买 + 打样', eta: '排期中' },
  { label: '质检封存', description: '质检、封存与留样', eta: '排期中' },
  { label: '专线物流', description: '交付与上门调试', eta: '排期中' },
];

const moodLabels = ['静谧', '先锋', '浪漫', '户外'];
const moodChipOptions = Array.from(new Set([...moodLabels, ...moodboards.map((item) => item.title)]));
const MAX_RENDER_SHOTS = 4;

const designPhaseInsights: Record<
  (typeof designPhases)[number],
  { subtitle: string; description: string; deliverables: string[]; baseDuration: number }
> = {
  灵感版: {
    subtitle: 'Mood briefing',
    description: '顾问收集宠物故事、空间照片与使用场景，输出多套 Moodboard 供灵感挑选。',
    deliverables: ['Moodboard 3 套', '故事板与材质线索', '采集清单 & 预约安排'],
    baseDuration: 3,
  },
  材质原型: {
    subtitle: 'Material lab',
    description: '工坊根据锁定色板与纹理制作触感样带，并模拟材质组合与刻印位置。',
    deliverables: ['材质样带寄送', '刻印排版稿', '结构/尺寸校核记录'],
    baseDuration: 7,
  },
  终稿锁定: {
    subtitle: 'Final approval',
    description: '将所有参数写入 Bespoke Brief，确认支付计划与交付方式后进入生产排期。',
    deliverables: ['Bespoke Brief vFinal', '支付计划 & 对账信息', '生产/物流档期确认'],
    baseDuration: 5,
  },
};

const membershipAcceleration: Record<string, number> = {
  atelier: 0,
  couture: -1,
  heritage: -2,
};

const createDefaultSelections = (product: Product): CustomSelections => ({
  color: product.customization.palette[0],
  accent: product.customization.accentPalette[0],
  finish: product.customization.finishes[0],
  pattern: product.customization.patterns[0],
  personalization: '',
  size: product.customization.sizes[0],
  mood: moodChipOptions[0] ?? moodLabels[0],
});

type FeedbackMessage = { type: 'error' | 'success'; text: string };

const createOrderFromBrief = (
  orderId: string,
  brief: Omit<BespokeBrief, 'orderId'>,
  product: Product,
): Order => ({
  id: orderId,
  reference: `PL-${product.id.toUpperCase()}-${orderId.slice(-4)}`,
  productName: product.name,
  previewUrl: product.heroImage,
  status: 'design',
  stages: orderStageTemplate.map((stage) => ({ ...stage })),
  stageIndex: 0,
  logistics: {
    partner: brief.shippingMethod,
    trackingCode: '待支付',
    lastUpdate: `等待 ${getPaymentLabel(brief.paymentMethod)} 确认`,
  },
});

function App() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof productCategories)[number]['id']>(
    'all',
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product>(productCatalog[0]);
  const [customSelections, setCustomSelections] = useState<CustomSelections>(
    createDefaultSelections(productCatalog[0]),
  );
  const [membershipTier, setMembershipTier] = useState(membershipTiers[0].id);
  const [membershipForm, setMembershipForm] = useState({
    guardian: '',
    email: '',
    petName: '',
    petType: '猫',
    story: '',
  });
  const [membershipSuccess, setMembershipSuccess] = useState('');
  const [activePhase, setActivePhase] = useState<DesignPhase>(designPhases[0]);
  const [selectedMoodboard, setSelectedMoodboard] = useState(moodboards[0].id);
  const [renderShots, setRenderShots] = useState<RenderShot[]>([]);
  const [activeRenderShotId, setActiveRenderShotId] = useState<string | null>(null);
  const [renderFeedback, setRenderFeedback] = useState<FeedbackMessage | null>(null);
  const [previewUpdatedAt, setPreviewUpdatedAt] = useState<Date>(new Date());
  const [bespokeForm, setBespokeForm] = useState({
    petName: '',
    guardian: '',
    requestedDelivery: '',
    notes: '',
  });
  const [briefs, setBriefs] = useState<BespokeBrief[]>([]);
  const [selectedBriefId, setSelectedBriefId] = useState<string | null>(null);
  const [briefFeedback, setBriefFeedback] = useState<FeedbackMessage | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activeCartItemId, setActiveCartItemId] = useState<string | null>(null);
  const [cartFeedback, setCartFeedback] = useState<FeedbackMessage | null>(null);
  const [paymentMethod, setPaymentMethod] = useState(paymentOptions[0].id);
  const [shippingMethod, setShippingMethod] = useState('白手套交付');
  const [paymentFeedback, setPaymentFeedback] = useState<FeedbackMessage | null>(null);
  const [orderList, setOrderList] = useState<Order[]>(activeOrders);
  const [activeOrderId, setActiveOrderId] = useState(activeOrders[0].id);

  const activeOrder = useMemo(
    () => orderList.find((order) => order.id === activeOrderId) ?? orderList[0],
    [orderList, activeOrderId],
  );

  const selectedBrief = useMemo(() => {
    if (briefs.length === 0) return null;
    if (!selectedBriefId) return briefs[0];
    return briefs.find((brief) => brief.id === selectedBriefId) ?? briefs[0];
  }, [briefs, selectedBriefId]);

  const priceEstimate = useMemo(
    () => calculateConfiguredPrice(selectedProduct, customSelections),
    [selectedProduct, customSelections],
  );

  const depositEstimate = useMemo(() => calculateDeposit(priceEstimate), [priceEstimate]);

  const activeCartItem = useMemo(() => {
    if (cartItems.length === 0) return null;
    if (!activeCartItemId) return cartItems[0];
    return cartItems.find((item) => item.id === activeCartItemId) ?? cartItems[0];
  }, [cartItems, activeCartItemId]);

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems],
  );

  const cartDeposit = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.depositAmount * item.quantity, 0),
    [cartItems],
  );

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    return productCatalog.filter((product) => {
      const matchCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const matchSearch =
        normalizedSearch.length === 0 ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.tags.some((tag) => tag.toLowerCase().includes(normalizedSearch));
      return matchCategory && matchSearch;
    });
  }, [selectedCategory, searchTerm]);

  const activePhaseInsight = useMemo(() => {
    const metadata = designPhaseInsights[activePhase] ?? designPhaseInsights[designPhases[0]];
    const acceleration = membershipAcceleration[membershipTier] ?? 0;
    const timelineDays = Math.max(1, metadata.baseDuration + acceleration);
    const personalizationLabel = customSelections.personalization || '待确认';
    return {
      ...metadata,
      timelineDays,
      narrative: `${metadata.description} 当前 ${selectedProduct.name} 方案以 ${customSelections.pattern}/${customSelections.finish} 呈现，色板 ${customSelections.color} → ${customSelections.accent}，刻印 ${personalizationLabel}。`,
      paletteSummary: `${customSelections.color} / ${customSelections.accent}`,
      personalizationLabel,
    };
  }, [activePhase, membershipTier, selectedProduct, customSelections]);

  const summaryDetails = selectedBrief
    ? {
        contextLabel: `当前 Brief · ${selectedBrief.petName}`,
        briefLabel: selectedBrief.id,
        productName: selectedBrief.productName,
        palette: `${selectedBrief.selections.color} / ${selectedBrief.selections.accent}`,
        mood: selectedBrief.selections.mood,
        personalization: selectedBrief.selections.personalization || '等待雕刻内容',
        priceRange: formatCurrency(selectedBrief.estimatedPrice),
        shipping: selectedBrief.shippingMethod,
        paymentMethod: getPaymentLabel(selectedBrief.paymentMethod),
        quantity: selectedBrief.quantity,
      }
    : activeCartItem
      ? {
          contextLabel: `待提交 Brief · ${activeCartItem.productName}`,
          briefLabel: activeCartItem.id,
          productName: activeCartItem.productName,
          palette: `${activeCartItem.selections.color} / ${activeCartItem.selections.accent}`,
          mood: activeCartItem.selections.mood,
          personalization: activeCartItem.selections.personalization || '等待雕刻内容',
          priceRange: formatCurrency(activeCartItem.unitPrice * activeCartItem.quantity),
          shipping: shippingMethod,
          paymentMethod: getPaymentLabel(paymentMethod),
          quantity: activeCartItem.quantity,
        }
      : {
          contextLabel: '当前选品预览',
          briefLabel: '尚未生成 Brief',
          productName: selectedProduct.name,
          palette: `${customSelections.color} / ${customSelections.accent}`,
          mood: customSelections.mood,
          personalization: customSelections.personalization || '等待雕刻内容',
          priceRange: formatCurrency(priceEstimate, selectedProduct.currency),
          shipping: shippingMethod,
          paymentMethod: getPaymentLabel(paymentMethod),
          quantity: 1,
        };

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setCustomSelections(createDefaultSelections(product));
    setActivePhase(designPhases[0]);
    setSelectedMoodboard(moodboards[0].id);
    setCartFeedback(null);
    setRenderFeedback(null);
  };

  const handleSelectionChange = (field: keyof CustomSelections, value: string) => {
    setRenderFeedback(null);
    setCustomSelections((prev) => ({ ...prev, [field]: value }));
  };

  const handleMembershipSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!membershipForm.guardian || !membershipForm.email || !membershipForm.petName) {
      setMembershipSuccess('请完善信息以便确认会员资格。');
      return;
    }
    const tier = membershipTiers.find((item) => item.id === membershipTier);
    setMembershipSuccess(
      `${membershipForm.guardian}，我们已为 ${membershipForm.petName} 预留 ${tier?.name} 审核名额，将在 2 小时内由 ${tier?.concierge} 对接。`,
    );
    setMembershipForm((prev) => ({ ...prev, story: '' }));
  };

  const handleAddCartItem = () => {
    const newItem: CartItem = {
      id: `CART-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      previewUrl: selectedProduct.heroImage,
      selections: { ...customSelections },
      quantity: 1,
      unitPrice: priceEstimate,
      depositAmount: depositEstimate,
    };
    setCartItems((prev) => [newItem, ...prev]);
    setActiveCartItemId(newItem.id);
    setCartFeedback({
      type: 'success',
      text: `${selectedProduct.name} 已加入购物车，订金参考 ${formatCurrency(depositEstimate)}。`,
    });
    setRenderFeedback(null);
  };

  const handleCartItemSelect = (cartItemId: string) => {
    setActiveCartItemId(cartItemId);
    setCartFeedback(null);
  };

  const handleCartQuantityChange = (cartItemId: string, quantity: number) => {
    if (Number.isNaN(quantity)) return;
    const normalized = Math.min(5, Math.max(1, quantity));
    setCartItems((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity: normalized } : item)),
    );
  };

  const handleCartRemove = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
    setCartFeedback(null);
    setActiveCartItemId((current) => (current === cartItemId ? null : current));
  };

  const handleBriefSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!bespokeForm.petName || !bespokeForm.guardian || !bespokeForm.requestedDelivery) {
      setBriefFeedback({ type: 'error', text: '请完善宠物姓名、联系人与期望交付日期。' });
      return;
    }
    const now = new Date();
    const briefId = `BRF-${now.getTime()}`;
    const orderId = `ORD-${now.getTime()}`;
    const productFromCart = activeCartItem
      ? productCatalog.find((product) => product.id === activeCartItem.productId)
      : null;
    const productForBrief = productFromCart ?? selectedProduct;
    const selectionsForBrief = activeCartItem?.selections ?? customSelections;
    const quantity = activeCartItem?.quantity ?? 1;
    const estimatedPrice = activeCartItem
      ? activeCartItem.unitPrice * activeCartItem.quantity
      : calculateConfiguredPrice(productForBrief, selectionsForBrief);
    const nextBriefWithoutOrder: Omit<BespokeBrief, 'orderId'> = {
      id: briefId,
      productId: productForBrief.id,
      productName: productForBrief.name,
      petName: bespokeForm.petName,
      guardian: bespokeForm.guardian,
      requestedDelivery: bespokeForm.requestedDelivery,
      notes: bespokeForm.notes,
      selections: { ...selectionsForBrief },
      paymentMethod,
      shippingMethod,
      createdAt: now.toISOString(),
      quantity,
      estimatedPrice,
      cartItemId: activeCartItem?.id,
    };
    const newOrder = createOrderFromBrief(orderId, nextBriefWithoutOrder, productForBrief);
    const nextBrief: BespokeBrief = { ...nextBriefWithoutOrder, orderId };
    setBriefs((prev) => [nextBrief, ...prev].slice(0, 3));
    setSelectedBriefId(nextBrief.id);
    setOrderList((prev) => [newOrder, ...prev]);
    setActiveOrderId(orderId);
    setBespokeForm({ petName: '', guardian: '', requestedDelivery: '', notes: '' });
    setBriefFeedback({
      type: 'success',
      text: `${nextBrief.petName} 的 ${nextBrief.productName} 已生成 ${nextBrief.id}，顾问将协助支付。`,
    });
    setPaymentFeedback(null);
  };

  const handleBriefSelect = (briefId: string) => {
    setSelectedBriefId(briefId);
    setPaymentFeedback(null);
  };

  const handleStageAdvance = (orderId: string) => {
    setOrderList((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextIndex = Math.min(order.stageIndex + 1, order.stages.length);
        return {
          ...order,
          stageIndex: nextIndex,
          status: statusSteps[Math.min(nextIndex, statusSteps.length - 1)],
        };
      }),
    );
  };

  const handleMoodboardSelect = (moodboardId: string) => {
    const selectedBoard = moodboards.find((item) => item.id === moodboardId);
    if (!selectedBoard) return;
    setSelectedMoodboard(selectedBoard.id);
    setCustomSelections((prev) => {
      const basePalette = selectedProduct.customization.palette;
      const accentPalette = selectedProduct.customization.accentPalette;
      const matchedColor =
        selectedBoard.palette.find((color) => basePalette.includes(color)) ?? basePalette[0];
      const matchedAccent =
        selectedBoard.palette.find((color) => accentPalette.includes(color)) ?? accentPalette[0];
      return {
        ...prev,
        mood: selectedBoard.title,
        color: matchedColor,
        accent: matchedAccent,
      };
    });
    setPreviewUpdatedAt(new Date());
    setRenderFeedback(null);
  };

  const handleCaptureRenderShot = () => {
    const shot: RenderShot = {
      id: `SHOT-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      phase: activePhase,
      selections: { ...customSelections },
      capturedAt: new Date().toISOString(),
      estimatedPrice: priceEstimate,
      depositAmount: depositEstimate,
      moodboardId: selectedMoodboard,
    };
    setRenderShots((prev) => [shot, ...prev].slice(0, MAX_RENDER_SHOTS));
    setActiveRenderShotId(shot.id);
    setRenderFeedback({
      type: 'success',
      text: `${shot.productName} · ${shot.phase} 快照已保存至展示墙。`,
    });
  };

  const handleApplyRenderShot = (shotId: string) => {
    const shot = renderShots.find((item) => item.id === shotId);
    if (!shot) {
      setRenderFeedback({ type: 'error', text: '未找到对应的展示快照。' });
      return;
    }
    const linkedProduct = productCatalog.find((product) => product.id === shot.productId);
    if (!linkedProduct) {
      setRenderFeedback({ type: 'error', text: '该快照关联的商品已下架。' });
      return;
    }
    setSelectedProduct(linkedProduct);
    setCustomSelections({ ...shot.selections });
    setActivePhase(shot.phase);
    if (moodboards.some((board) => board.id === shot.moodboardId)) {
      setSelectedMoodboard(shot.moodboardId);
    }
    setPreviewUpdatedAt(new Date());
    setActiveRenderShotId(shot.id);
    setRenderFeedback({ type: 'success', text: `已恢复 ${shot.productName} 的 ${shot.phase} 快照。` });
  };

  const handleRemoveRenderShot = (shotId: string) => {
    setRenderShots((prev) => prev.filter((shot) => shot.id !== shotId));
    setActiveRenderShotId((current) => (current === shotId ? null : current));
    setRenderFeedback({ type: 'success', text: '已从展示墙移除快照。' });
  };

  const handlePaymentRedirect = () => {
    if (!selectedBrief) {
      setPaymentFeedback({ type: 'error', text: '请先生成 Brief 再进行支付。' });
      return;
    }
    const paymentLabel = getPaymentLabel(selectedBrief.paymentMethod);
    setPaymentFeedback({
      type: 'success',
      text: `${paymentLabel} 已唤起，订单 ${selectedBrief.orderId} 将在支付确认后锁定生产。`,
    });
    setOrderList((prev) =>
      prev.map((order) => {
        if (order.id !== selectedBrief.orderId) return order;
        const stageIndexAfterPayment = Math.max(order.stageIndex, 1);
        const normalizedStageIndex = Math.min(stageIndexAfterPayment, order.stages.length);
        return {
          ...order,
          stageIndex: normalizedStageIndex,
          status: statusSteps[Math.min(normalizedStageIndex, statusSteps.length - 1)],
          logistics: {
            ...order.logistics,
            trackingCode: `PAY-${selectedBrief.id}`,
            lastUpdate: `${paymentLabel} 回执已生成，等待工坊排期`,
          },
        };
      }),
    );
    setActiveOrderId(selectedBrief.orderId);
  };

  return (
    <div className="app-shell">
      <div className="hero">
        <div className="hero-content">
          <p className="eyebrow">req_01y6iv · PETS LOVE Atelier</p>
          <h1>
            定制宠物用品电商
            <span> · 一客一单的高端体验</span>
          </h1>
          <p className="subtitle">
            会员招募、选品、定制打样、支付到订单追踪的全链路体验。为每一位宠物与守护者打造私享的仪式感。
          </p>
          <div className="hero-actions">
            <button className="primary">预约定制顾问</button>
            <button className="ghost">下载品牌手册</button>
          </div>
          <div className="hero-stats">
            <div>
              <p className="stat-value">98%</p>
              <p className="stat-label">打样一次通过率</p>
            </div>
            <div>
              <p className="stat-value">72h</p>
              <p className="stat-label">极速出图 · VIP</p>
            </div>
            <div>
              <p className="stat-value">16</p>
              <p className="stat-label">驻场艺术家</p>
            </div>
          </div>
        </div>
        <div className="hero-preview">
          <div className="preview-card">
            <p>当前定制</p>
            <h3>{selectedProduct.name}</h3>
            <p className="preview-desc">{selectedProduct.description}</p>
            <div className="preview-materials">
              {selectedProduct.customization.baseMaterials.map((material) => (
                <span key={material}>{material}</span>
              ))}
            </div>
            <div className="preview-gradient">
              <div
                className="preview-badge"
                style={{
                  background: `linear-gradient(145deg, ${customSelections.color}, ${customSelections.accent})`,
                }}
              >
                {customSelections.pattern}
              </div>
              <div className="preview-overlay">
                <p>{customSelections.personalization || '等待雕刻内容'}</p>
              </div>
            </div>
            <small>打样更新：{previewUpdatedAt.toLocaleTimeString()}</small>
          </div>
        </div>
      </div>

      <section className="membership">
        <SectionHeader
          eyebrow="01 · 会员计划"
          title="加入 Atelier 会员立即启动定制流程"
          description="选择服务等级、提交宠物资料，24 小时内完成审核后可获得专属顾问与定制窗口。"
          actions={
            <select value={membershipTier} onChange={(event) => setMembershipTier(event.target.value)}>
              {membershipTiers.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.name}
                </option>
              ))}
            </select>
          }
        />
        <div className="membership-grid">
          {membershipTiers.map((tier) => (
            <article
              key={tier.id}
              className={`membership-card ${tier.id === membershipTier ? 'active' : ''}`}
              onClick={() => setMembershipTier(tier.id)}
            >
              <div className="card-header">
                <p>{tier.fee}</p>
                <h3>{tier.name}</h3>
              </div>
              <p>{tier.description}</p>
              <ul>
                {tier.perks.map((perk) => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
              <footer>
                <p>制作窗口：{tier.madeToOrderWindow}</p>
                <p>顾问：{tier.concierge}</p>
              </footer>
            </article>
          ))}
        </div>
        <form className="membership-form" onSubmit={handleMembershipSubmit}>
          <div className="form-grid">
            <label>
              宠物守护人
              <input
                value={membershipForm.guardian}
                onChange={(event) => setMembershipForm((prev) => ({ ...prev, guardian: event.target.value }))}
                placeholder="如：陈若 · 主理人"
              />
            </label>
            <label>
              联系邮箱
              <input
                value={membershipForm.email}
                onChange={(event) => setMembershipForm((prev) => ({ ...prev, email: event.target.value }))}
                placeholder="brand@petlove.com"
                type="email"
              />
            </label>
            <label>
              宠物姓名
              <input
                value={membershipForm.petName}
                onChange={(event) => setMembershipForm((prev) => ({ ...prev, petName: event.target.value }))}
                placeholder="Blu · 史努比犬"
              />
            </label>
            <label>
              宠物类型
              <select
                value={membershipForm.petType}
                onChange={(event) => setMembershipForm((prev) => ({ ...prev, petType: event.target.value }))}
              >
                <option value="猫">猫</option>
                <option value="犬">犬</option>
                <option value="异宠">异宠</option>
              </select>
            </label>
          </div>
          <label>
            生活方式故事
            <textarea
              value={membershipForm.story}
              onChange={(event) => setMembershipForm((prev) => ({ ...prev, story: event.target.value }))}
              placeholder="描述宠物与家庭的日常、喜好与注意事项，顾问将据此匹配设计师。"
            />
          </label>
          <button className="primary" type="submit">
            提交会员申请
          </button>
          {membershipSuccess && <p className="success">{membershipSuccess}</p>}
        </form>
      </section>

      <section className="catalog">
        <SectionHeader
          eyebrow="02 · 商品选品"
          title="精选定制品类 · 日常、软装与艺术收藏"
          description="在数字 Catalog 中了解材质、工艺与交付方式，并可直接添加至定制工作流。"
          actions={
            <div className="catalog-actions">
              <input
                placeholder="搜索材质、功能或关键词"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          }
        />
        <div className="catalog-filter">
          {productCategories.map((category) => (
            <button
              key={category.id}
              className={selectedCategory === category.id ? 'active' : ''}
              onClick={() => setSelectedCategory(category.id)}
              type="button"
            >
              {category.label}
            </button>
          ))}
        </div>
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className={`product-card ${product.id === selectedProduct.id ? 'active' : ''}`}
            >
              <img src={product.heroImage} alt={product.name} />
              <div className="product-body">
                <div>
                  <p className="eyebrow">{product.priceRange}</p>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                </div>
                <div className="tag-row">
                  {product.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <p className="lead-time">{product.leadTime}</p>
                <button className="secondary" type="button" onClick={() => handleProductSelect(product)}>
                  加入定制工作流
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="studio">
        <SectionHeader
          eyebrow="03 · 定制效果展示"
          title="选择材质、色板与工艺，一键生成效果图"
          description="系统根据选品参数即刻渲染预览，并同步到顾问后台以供协同确认。"
        />
        <div className="studio-grid">
          <div className="studio-panel">
            <h3>材质 & 配色</h3>
            <div className="option-group">
              <p>主色调</p>
              <div className="swatch-row">
                {selectedProduct.customization.palette.map((color) => (
                  <button
                    key={color}
                    type="button"
                    style={{ background: color }}
                    className={customSelections.color === color ? 'swatch active' : 'swatch'}
                    onClick={() => handleSelectionChange('color', color)}
                  />
                ))}
              </div>
            </div>
            <div className="option-group">
              <p>高光色</p>
              <div className="swatch-row">
                {selectedProduct.customization.accentPalette.map((accent) => (
                  <button
                    key={accent}
                    type="button"
                    style={{ background: accent }}
                    className={customSelections.accent === accent ? 'swatch active' : 'swatch'}
                    onClick={() => handleSelectionChange('accent', accent)}
                  />
                ))}
              </div>
            </div>
            <label>
              纹理/工艺
              <select
                value={customSelections.pattern}
                onChange={(event) => handleSelectionChange('pattern', event.target.value)}
              >
                {selectedProduct.customization.patterns.map((pattern) => (
                  <option key={pattern} value={pattern}>
                    {pattern}
                  </option>
                ))}
              </select>
            </label>
            <label>
              表面处理
              <select
                value={customSelections.finish}
                onChange={(event) => handleSelectionChange('finish', event.target.value)}
              >
                {selectedProduct.customization.finishes.map((finish) => (
                  <option key={finish} value={finish}>
                    {finish}
                  </option>
                ))}
              </select>
            </label>
            <label>
              尺寸
              <select
                value={customSelections.size}
                onChange={(event) => handleSelectionChange('size', event.target.value)}
              >
                {selectedProduct.customization.sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
            <label>
              个性化刻印
              <input
                value={customSelections.personalization}
                onChange={(event) => handleSelectionChange('personalization', event.target.value)}
                placeholder="如：Blu — Midnight Sonnet"
              />
            </label>
            <div className="mood-row">
              {moodChipOptions.map((label) => (
                <button
                  key={label}
                  type="button"
                  className={customSelections.mood === label ? 'chip active' : 'chip'}
                  onClick={() => handleSelectionChange('mood', label)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="studio-canvas">
            <div className="canvas-header">
              <div>
                <p className="eyebrow">实时渲染</p>
                <h3>{selectedProduct.name} 打样预览</h3>
              </div>
              <button
                className="primary"
                type="button"
                onClick={() => setPreviewUpdatedAt(new Date())}
              >
                重新渲染
              </button>
            </div>
            <div className="canvas-preview">
              <div
                className="preview-object"
                style={{
                  background: `radial-gradient(circle at 20% 20%, ${customSelections.accent}, transparent), linear-gradient(145deg, ${customSelections.color}, ${customSelections.accent})`,
                }}
              >
                <span>{customSelections.personalization || '待雕刻'}</span>
              </div>
              <div className="preview-info">
                <p>
                  Moodboard：<strong>{customSelections.mood}</strong>
                </p>
                <p>纹理：{customSelections.pattern}</p>
                <p>表面：{customSelections.finish}</p>
                <p>尺寸：{customSelections.size}</p>
                <p>更新时间：{previewUpdatedAt.toLocaleTimeString()}</p>
              </div>
            </div>
            <div className="phase-insight">
              <div>
                <p className="eyebrow">{activePhaseInsight.subtitle}</p>
                <h4>
                  {activePhase} · 预计 {activePhaseInsight.timelineDays} 天
                </h4>
                <p>{activePhaseInsight.narrative}</p>
              </div>
              <ul>
                {activePhaseInsight.deliverables.map((deliverable) => (
                  <li key={deliverable}>{deliverable}</li>
                ))}
              </ul>
              <div className="phase-metrics">
                <span>色板：{activePhaseInsight.paletteSummary}</span>
                <span>刻印：{activePhaseInsight.personalizationLabel}</span>
              </div>
            </div>
            <div className="phase-row">
              {designPhases.map((phase) => (
                <button
                  key={phase}
                  className={activePhase === phase ? 'chip active' : 'chip'}
                  type="button"
                  onClick={() => setActivePhase(phase)}
                >
                  {phase}
                </button>
              ))}
            </div>
            <div className="moodboard-grid">
              {moodboards.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMoodboardSelect(item.id)}
                  className={`moodboard-card ${selectedMoodboard === item.id ? 'active' : ''}`}
                >
                  <div className="palette-row">
                    {item.palette.map((color) => (
                      <span key={color} style={{ background: color }} />
                    ))}
                  </div>
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="render-wall">
              <div className="render-wall-header">
                <div>
                  <p className="eyebrow">展示墙</p>
                  <h4>定制效果快照</h4>
                </div>
                <button className="ghost" type="button" onClick={handleCaptureRenderShot}>
                  保存至展示墙
                </button>
              </div>
              {renderShots.length === 0 ? (
                <p className="render-wall-empty">
                  暂无快照。保存当前效果以对比不同 moodboard 或尺寸，系统最多保留 {MAX_RENDER_SHOTS} 份。
                </p>
              ) : (
                <div className="render-shot-grid">
                  {renderShots.map((shot) => (
                    <article
                      key={shot.id}
                      className={`shot-card ${activeRenderShotId === shot.id ? 'active' : ''}`}
                    >
                      <div
                        className="shot-preview"
                        style={{
                          background: `linear-gradient(140deg, ${shot.selections.color}, ${shot.selections.accent})`,
                        }}
                      >
                        <span>{shot.selections.pattern}</span>
                      </div>
                      <div className="shot-body">
                        <p>{shot.productName}</p>
                        <p>
                          {shot.phase} · {shot.selections.mood}
                        </p>
                        <p>色板：{shot.selections.color} / {shot.selections.accent}</p>
                        <p>预算：{formatCurrency(shot.estimatedPrice)}</p>
                        <p>订金：{formatCurrency(shot.depositAmount)}</p>
                        <p>捕捉：{new Date(shot.capturedAt).toLocaleString()}</p>
                      </div>
                      <div className="shot-actions">
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => handleApplyRenderShot(shot.id)}
                        >
                          应用到预览
                        </button>
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => handleRemoveRenderShot(shot.id)}
                        >
                          移除
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {renderFeedback && (
                <p className={renderFeedback.type === 'error' ? 'error' : 'success'}>
                  {renderFeedback.text}
                </p>
              )}
            </div>
            <div className="studio-footer">
              <div>
                <p>金额预估：{formatCurrency(priceEstimate, selectedProduct.currency)}</p>
                <p>订金参考（30%）：{formatCurrency(depositEstimate, selectedProduct.currency)}</p>
              </div>
              <button className="primary" type="button" onClick={handleAddCartItem}>
                加入购物车
              </button>
            </div>
            {cartFeedback && (
              <p className={cartFeedback.type === 'error' ? 'error' : 'success'}>
                {cartFeedback.text}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="cart">
        <SectionHeader
          eyebrow="04 · 购物车"
          title="整理待生产的作品清单"
          description="可一次性为多位宠物或多种品类排产，支持选择 Brief 来源、调整数量与移除样品。"
        />
        <div className="cart-grid">
          <div className="cart-items">
            {cartItems.length === 0 ? (
              <p className="empty-state">
                购物车为空，请从上方选品并加入购物车，系统会根据配置计算订金与生产顺序。
              </p>
            ) : (
              cartItems.map((item) => {
                const isActive = activeCartItem?.id === item.id;
                return (
                  <article key={item.id} className={`cart-card ${isActive ? 'active' : ''}`}>
                    <div className="cart-card-header">
                      <div>
                        <h4>{item.productName}</h4>
                        <p>{item.selections.mood} · {item.selections.pattern}</p>
                      </div>
                      <p className="cart-price">
                        单件：{formatCurrency(item.unitPrice)} · 订金 {formatCurrency(item.depositAmount)}
                      </p>
                    </div>
                    <div className="cart-card-body">
                      <div className="cart-meta">
                        <p>颜色：{item.selections.color}</p>
                        <p>高光：{item.selections.accent}</p>
                        <p>尺寸：{item.selections.size}</p>
                        <p>刻印：{item.selections.personalization || '待补充'}</p>
                      </div>
                      <label className="quantity-field">
                        数量
                        <input
                          type="number"
                          aria-label={`数量-${item.productName}`}
                          min={1}
                          max={5}
                          value={item.quantity}
                          onChange={(event) => handleCartQuantityChange(item.id, Number(event.target.value))}
                        />
                      </label>
                    </div>
                    <div className="cart-card-actions">
                      <button
                        className={isActive ? 'secondary active' : 'secondary'}
                        type="button"
                        onClick={() => handleCartItemSelect(item.id)}
                      >
                        {isActive ? '当前 Brief 来源' : '设为 Brief 来源'}
                      </button>
                      <button
                        className="ghost"
                        type="button"
                        onClick={() => handleCartRemove(item.id)}
                        aria-label={`移除${item.productName}`}
                      >
                        移除
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
          <div className="cart-summary">
            <h3>金额预估</h3>
            <p>项目数：{cartItems.length}</p>
            <p data-testid="cart-subtotal">作品合计：{formatCurrency(cartSubtotal || priceEstimate)}</p>
            <p data-testid="cart-deposit">订金参考：{formatCurrency(cartDeposit || depositEstimate)}</p>
            <p className="cart-note">
              金额将根据最终 Brief 锁定。Couture/Heritage 会员可申请拆分账期与白手套交付。
            </p>
            <p className="cart-note">完成 Brief 后继续在下方选择支付方式。</p>
          </div>
        </div>
      </section>

      <section className="checkout">
        <SectionHeader
          eyebrow="05 · 生成下单信息"
          title="确认 Bespoke Brief 并完成支付"
          description="选定预览后，可生成生产 brief、选择支付方式与交付方式。团队将在后台同步所有节点。"
        />
        <div className="checkout-grid">
          <form className="brief-form" onSubmit={handleBriefSubmit}>
            <h3>定制 Brief</h3>
            <label>
              宠物姓名
              <input
                value={bespokeForm.petName}
                onChange={(event) => setBespokeForm((prev) => ({ ...prev, petName: event.target.value }))}
                placeholder="Blu / Lune / Amber..."
              />
            </label>
            <label>
              联系人
              <input
                value={bespokeForm.guardian}
                onChange={(event) => setBespokeForm((prev) => ({ ...prev, guardian: event.target.value }))}
                placeholder="陈若 · 家族策展人"
              />
            </label>
            <label>
              期望交付日期
              <input
                type="date"
                value={bespokeForm.requestedDelivery}
                onChange={(event) =>
                  setBespokeForm((prev) => ({ ...prev, requestedDelivery: event.target.value }))
                }
              />
            </label>
            <label>
              备注
              <textarea
                value={bespokeForm.notes}
                onChange={(event) => setBespokeForm((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="如需外地安装、备用套件或多件同步制作，请备注。"
              />
            </label>
            <button className="primary" type="submit">
              生成 Brief
            </button>
            {briefFeedback && (
              <p className={briefFeedback.type === 'error' ? 'error' : 'success'}>
                {briefFeedback.text}
              </p>
            )}
            {briefs.length > 0 && (
              <div className="brief-list">
                <p>最近生成的 Brief</p>
                <ul>
                  {briefs.map((brief) => {
                    const isActive = selectedBrief?.id === brief.id;
                    return (
                      <li key={brief.id}>
                        <button
                          type="button"
                          className={`brief-pill ${isActive ? 'active' : ''}`}
                          onClick={() => handleBriefSelect(brief.id)}
                        >
                          <strong>{brief.id}</strong> · {brief.productName} · {brief.petName} ·{' '}
                          {new Date(brief.createdAt).toLocaleString()} ·{' '}
                          {formatCurrency(brief.estimatedPrice)} · {brief.quantity} 件 ·{' '}
                          {getPaymentLabel(brief.paymentMethod)}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </form>
          <div className="payment-panel">
            <h3>支付 & 交付</h3>
            <div className="payment-options">
              {paymentOptions.map((option) => (
                <label key={option.id} className={paymentMethod === option.id ? 'payment-card active' : 'payment-card'}>
                  <input
                    type="radio"
                    name="payment"
                    value={option.id}
                    checked={paymentMethod === option.id}
                    onChange={() => setPaymentMethod(option.id)}
                  />
                  <div>
                    <strong>{option.name}</strong>
                    <p>{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
            <label>
              交付方式
              <select value={shippingMethod} onChange={(event) => setShippingMethod(event.target.value)}>
                <option value="白手套交付">白手套交付</option>
                <option value="艺术品温控专线">艺术品温控专线</option>
                <option value="国际空运">国际空运</option>
              </select>
            </label>
            <div className="summary-card">
              <p>{summaryDetails.contextLabel}</p>
              <p>关联编号：{summaryDetails.briefLabel}</p>
              <p>当前作品：{summaryDetails.productName}</p>
              <p>色板：{summaryDetails.palette}</p>
              <p>Mood：{summaryDetails.mood}</p>
              <p>刻印：{summaryDetails.personalization}</p>
              <p>数量：{summaryDetails.quantity}</p>
              <p>预计费用：{summaryDetails.priceRange}</p>
              <p>交付：{summaryDetails.shipping}</p>
              <p>支付方式：{summaryDetails.paymentMethod}</p>
            </div>
            <button className="secondary" type="button" onClick={handlePaymentRedirect}>
              跳转支付
            </button>
            {paymentFeedback && (
              <p className={paymentFeedback.type === 'error' ? 'error' : 'success'}>
                {paymentFeedback.text}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="orders">
        <SectionHeader
          eyebrow="06 · 订单追踪"
          title="可视化的生产节点与物流通知"
          description="系统会同步工坊进度、质检与物流数据，订单状态透明可追溯。"
        />
        <div className="orders-grid">
          <div className="order-list">
            {orderList.map((order) => (
              <article
                key={order.id}
                className={`order-card ${order.id === activeOrder.id ? 'active' : ''}`}
                onClick={() => setActiveOrderId(order.id)}
              >
                <header>
                  <h4>{order.productName}</h4>
                  <p>{order.reference}</p>
                </header>
                <p>
                  当前节点：
                  {order.stageIndex >= order.stages.length
                    ? '交付完成'
                    : order.stages[order.stageIndex].label}
                </p>
                <button
                  className="ghost"
                  type="button"
                  onClick={() => handleStageAdvance(order.id)}
                  disabled={order.stageIndex >= order.stages.length}
                >
                  {order.stageIndex >= order.stages.length ? '已完成' : '推进至下一阶段'}
                </button>
              </article>
            ))}
          </div>
          <div className="order-detail">
            <img src={activeOrder.previewUrl} alt={activeOrder.productName} />
            <h3>{activeOrder.productName}</h3>
            <p>{activeOrder.reference}</p>
            <div className="timeline">
              {activeOrder.stages.map((stage, index) => (
                <div
                  key={stage.label}
                  className={`timeline-step ${index <= activeOrder.stageIndex ? 'done' : ''}`}
                >
                  <span>{stage.label}</span>
                  <p>{stage.description}</p>
                  <small>ETA: {stage.eta}</small>
                </div>
              ))}
            </div>
            <div className="logistics">
              <p>物流：{activeOrder.logistics.partner}</p>
              <p>运单：{activeOrder.logistics.trackingCode}</p>
              <p>最新：{activeOrder.logistics.lastUpdate}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="testimonials">
        <SectionHeader
          eyebrow="07 · 体验回声"
          title="来自收藏家的反馈"
          description="每一个作品都配套可追溯档案，客户可复刻、巡展或赠礼。"
        />
        <div className="testimonial-grid">
          {testimonials.map((item) => (
            <article key={item.id} className="testimonial-card">
              <p className="quote">“{item.quote}”</p>
              <p className="client">
                {item.client} · {item.pet}
              </p>
              <p className="deliverable">{item.deliverable}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div>
          <p className="eyebrow">Contact</p>
          <h3>预约顾问 · 体验工坊驻留</h3>
          <p>
            WeChat：{brandContact.wechat} · 电话：{brandContact.phone} · 邮箱：{brandContact.email}
          </p>
        </div>
        <button className="primary">立即沟通</button>
      </footer>
    </div>
  );
}

export default App;
