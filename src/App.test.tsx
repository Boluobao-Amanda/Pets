import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('PETS LOVE custom flow', () => {
  it('submits membership data when required fields are filled', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByPlaceholderText('如：陈若 · 主理人'), '李凝');
    await user.type(screen.getByPlaceholderText('brand@petlove.com'), 'li@atelier.com');
    await user.type(screen.getByPlaceholderText('Blu · 史努比犬'), 'Lune');

    await user.click(screen.getByRole('button', { name: '提交会员申请' }));

    await screen.findByText(/李凝，我们已为 Lune 预留/);
  });

  it('binds selected briefs to summary and payment feedback', async () => {
    const user = userEvent.setup();
    render(<App />);

    const paymentPanel = screen.getByText('支付 & 交付').parentElement as HTMLElement;
    const cartHeading = screen.getByText('整理待生产的作品清单');
    const cartSection = cartHeading.closest('section');
    expect(cartSection).not.toBeNull();
    const getCartItems = () => within(cartSection as HTMLElement).queryAllByRole('article');
    const addCurrentConfigToCart = async () => {
      const previousCount = getCartItems().length;
      await user.click(screen.getByRole('button', { name: '加入购物车' }));
      await waitFor(() => {
        expect(getCartItems().length).toBe(previousCount + 1);
      });
    };
    await addCurrentConfigToCart();
    const briefFormHeading = screen.getByText('定制 Brief');
    const briefForm = briefFormHeading.closest('form');
    expect(briefForm).not.toBeNull();
    const form = briefForm as HTMLFormElement;

    const fillBrief = async (petName: string, guardian: string, date: string, notes: string) => {
      await user.type(within(form).getByLabelText('宠物姓名'), petName);
      await user.type(within(form).getByLabelText('联系人'), guardian);
      const dateInput = within(form).getByLabelText('期望交付日期');
      await user.type(dateInput, date);
      await user.type(within(form).getByLabelText('备注'), notes);
      await user.click(within(form).getByRole('button', { name: '生成 Brief' }));
    };

    await fillBrief('Alpha', '守护者A', '2025-01-01', '第一单');
    const briefListLabel = await screen.findByText('最近生成的 Brief');
    const briefSection = briefListLabel.parentElement as HTMLElement;
    await within(briefSection).findByRole('button', { name: /Alpha/ });

    const daybedCard =
      screen.getAllByRole('article').find((article) =>
        within(article).queryByText('香氛云朵宠物榻'),
      ) ?? null;
    expect(daybedCard).not.toBeNull();
    await user.click(within(daybedCard as HTMLElement).getByRole('button', { name: '加入定制工作流' }));
    await addCurrentConfigToCart();
    await user.selectOptions(screen.getByLabelText('交付方式'), '国际空运');
    await user.click(screen.getByRole('radio', { name: /支付宝 · 全额支付/ }));

    await fillBrief('Beta', '守护者B', '2025-02-02', '第二单');
    const alphaButton = within(briefSection).getByRole('button', { name: /Alpha/ });
    await user.click(alphaButton);

    await within(paymentPanel).findByText(/交付：白手套交付/);
    await user.click(screen.getByRole('button', { name: '跳转支付' }));
    await screen.findByText(/微信支付 · 设计押金 已唤起/);

    const betaButton = within(briefSection).getByRole('button', { name: /Beta/ });
    await user.click(betaButton);
    await within(paymentPanel).findByText(/交付：国际空运/);
    await user.click(screen.getByRole('button', { name: '跳转支付' }));
    await screen.findByText(/支付宝 · 全额支付 已唤起/);
  });

  it('aggregates cart totals when quantities change', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '加入购物车' }));
    const cartHeading = screen.getByText('整理待生产的作品清单');
    const cartSection = cartHeading.closest('section');
    expect(cartSection).not.toBeNull();
    const cartCards = await within(cartSection as HTMLElement).findAllByRole('article');
    expect(cartCards.length).toBeGreaterThan(0);
    const firstCartCard = cartCards[0];

    const subtotal = screen.getByTestId('cart-subtotal');
    const deposit = screen.getByTestId('cart-deposit');
    const parseCurrency = (value: string | null) => Number((value ?? '').replace(/[^\d]/g, '') || 0);
    const subtotalBefore = parseCurrency(subtotal.textContent);
    const depositBefore = parseCurrency(deposit.textContent);
    expect(subtotalBefore).toBeGreaterThan(0);
    expect(depositBefore).toBeGreaterThan(0);

    const quantityInput = within(firstCartCard).getByLabelText(/数量/);
    fireEvent.change(quantityInput, { target: { value: '2' } });

    await waitFor(() => {
      const subtotalAfter = parseCurrency(subtotal.textContent);
      const depositAfter = parseCurrency(deposit.textContent);
      expect(subtotalAfter).toBe(subtotalBefore * 2);
      expect(depositAfter).toBe(depositBefore * 2);
    });
  });

  it('stores render shots on the showcase wall and reapplies them to the preview', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.selectOptions(screen.getByLabelText('纹理/工艺'), '定制星座');
    await user.selectOptions(screen.getByLabelText('表面处理'), '镜面');
    await user.type(screen.getByPlaceholderText('如：Blu — Midnight Sonnet'), 'Alpha crest');

    await user.click(screen.getByRole('button', { name: '保存至展示墙' }));
    const applyButton = await screen.findByRole('button', { name: '应用到预览' });

    await user.selectOptions(screen.getByLabelText('纹理/工艺'), '星轨刻纹');
    await user.click(applyButton);
    await screen.findByText('纹理：定制星座');
  });
});
