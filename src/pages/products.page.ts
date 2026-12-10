import type { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import type { ProductInfo } from '@models/models';
import { parsePrice } from '@utils/price';

/** /products page - list of products. */
export class ProductsPage extends BasePage {
  readonly productCards: Locator;
  /** Modal "Added!" hiện ra sau khi bấm Add to cart. */
  readonly addedModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.addedModal = page.locator('#cartModal');
    this.continueShoppingButton = this.addedModal.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.addedModal.getByRole('link', { name: 'View Cart' });
  }

  async open(): Promise<void> {
    await this.goto('/products');
  }

  card(index: number): Locator {
    return this.productCards.nth(index);
  }

  /** Đọc tên + giá hiển thị trên card để dùng làm "expected" khi verify giỏ hàng. */
  async getProductInfo(index: number): Promise<ProductInfo> {
    const info = this.card(index).locator('.productinfo');
    const name = (await info.locator('p').innerText()).trim();
    const priceText = (await info.locator('h2').innerText()).trim();
    return { name, priceText, unitPrice: parsePrice(priceText) };
  }

  /**
   * Hover card để hiện overlay rồi bấm "Add to cart" (nút trên overlay mới click được).
   * Chờ modal "Added!" xuất hiện để biết request thêm giỏ hàng đã hoàn tất.
   */
  async addToCart(index: number): Promise<void> {
    const card = this.card(index);
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await card.locator('.product-overlay .add-to-cart').click();
    await this.addedModal.waitFor({ state: 'visible' });
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
    await this.addedModal.waitFor({ state: 'hidden' });
  }

  async viewCartFromModal(): Promise<void> {
    await this.viewCartLink.click();
  }
}
