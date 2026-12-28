import { test, expect, type Page } from "@playwright/test";

interface Fixtures {
  cars: { _id: string; brand: string; model: string }[];
  bookings: { _id: string; status: string }[];
  requests: Record<string, number>;
}

const API = "http://127.0.0.1:4500";
const PASSWORD = "FlowCheck123!";
let fixtures: Fixtures;

async function login(page: Page, role = "driver") {
  await page.goto("/login");
  await page.getByTestId("login-email-input").fill(`${role}@prompt-drive.test`);
  await page.getByTestId("login-password-input").fill(PASSWORD);
  await page.getByTestId("login-submit-button").click();
  await expect(page.getByTestId("nav-profile-menu-button")).toBeVisible();
}

async function payment(page: Page, cardNumber: string) {
  await page.getByTestId("payment-card-number-input").fill(cardNumber);
  await page.getByTestId("payment-card-holder-input").fill("Browser Test");
  await page.getByTestId("payment-expiry-date-input").click();
  await page.getByTestId("payment-expiry-month-select").selectOption("12");
  await page.getByTestId("payment-expiry-year-select").selectOption(String(new Date().getFullYear() + 2));
  await page.getByTestId("payment-expiry-confirm-button").click();
  await page.getByTestId("payment-cvv-input").fill("123");
  await page.getByTestId("booking-payment-submit-button").click();
}

test.beforeEach(async ({ request }) => {
  const response = await request.post(`${API}/__control`, { data: { reset: true, mode: "normal" } });
  fixtures = await response.json();
});

test("session cookie, profile photo preview/save, navbar refresh and logout", async ({ page }) => {
  await login(page);
  const cookie = (await page.context().cookies()).find(item => item.name === "access_token");
  expect(cookie?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain("access_token");
  await page.goto("/profile");
  await expect(page.getByTestId("profile-avatar-input")).toHaveClass(/sr-only/);
  const avatarChooser = page.waitForEvent("filechooser");
  await page.getByTestId("profile-avatar-choose-button").click();
  await (await avatarChooser).setFiles({
    name: "avatar.png", mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64"),
  });
  await expect(page.getByTestId("profile-edit-form")).toBeVisible();
  await expect(page.getByRole("img", { name: "Profile photo", exact: true })).toHaveAttribute("src", /^blob:/);
  await page.getByTestId("profile-name-input").fill("Updated driver");
  await page.getByTestId("profile-save-button").click();
  await expect(page.getByRole("status")).toHaveText("Profile updated.");
  const photoUrl = new URL("/images/brand/prompt-drive-icon.png", page.url()).href;
  await expect(page.getByRole("img", { name: "Profile photo", exact: true })).toHaveJSProperty("src", photoUrl);
  const navbarPhoto = page.getByTestId("nav-profile-menu-button").locator("img");
  await expect(navbarPhoto).toHaveJSProperty("src", photoUrl);
  await expect.poll(() => navbarPhoto.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
  await page.reload();
  await expect(navbarPhoto).toHaveJSProperty("src", photoUrl);
  await page.getByTestId("nav-profile-menu-button").click();
  await page.getByTestId("nav-logout-button").click();
  await expect(page).toHaveURL("http://127.0.0.1:3100/");
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login/);
});

test("pending and cancelled bookings cannot display a confirmation", async ({ page }) => {
  await login(page);
  for (const status of ["pending", "cancelled"]) {
    const booking = fixtures.bookings.find(item => item.status === status)!;
    await page.goto(`/bookings/${booking._id}/confirmation`);
    await expect(page).toHaveURL(new RegExp(`/bookings/${booking._id}$`));
    await expect(page.getByRole("heading", { name: "Booking confirmed" })).toHaveCount(0);
  }
  const confirmed = fixtures.bookings.find(item => item.status === "confirmed")!;
  await page.goto(`/bookings/${confirmed._id}/confirmation`);
  await expect(page.getByRole("heading", { name: "Booking confirmed" })).toBeVisible();
});

test("shared search/filter radius matches the pickup field and backdrop dismisses", async ({ page }) => {
  await page.goto("/");
  const radius = await page.getByTestId("car-search-start-date-input").evaluate(element => getComputedStyle(element).borderRadius);
  await login(page);
  await page.goto("/bookings");
  await expect(page.getByTestId("booking-search-input")).toHaveCSS("border-radius", radius);
  await page.getByTestId("booking-filters-open-button").click();
  await expect(page.getByTestId("booking-filters-status-select")).toHaveCSS("border-radius", radius);
  await expect(page.getByTestId("booking-filters-sort-select")).toHaveCSS("border-radius", radius);
  await page.getByTestId("booking-filters-dialog").getByText("Status", { exact: true }).click();
  await expect(page.getByTestId("booking-filters-status-select")).not.toBeFocused();
  await page.mouse.click(5, 5);
  await expect(page.getByTestId("booking-filters-dialog")).not.toBeVisible();
});

test("search, car details, declined checkout, retry on the same booking and cancellation", async ({ page, request }) => {
  await login(page);
  const dates = new URLSearchParams({ startDate: new Date(Date.now() + 90 * 86400000).toISOString(), endDate: new Date(Date.now() + 91 * 86400000).toISOString() });
  await page.goto(`/cars?${dates}`);
  await page.getByTestId(`car-card-${fixtures.cars[1]._id}-link`).click();
  await page.getByTestId("car-booking-book-now-button").click();
  await expect(page.getByRole("heading", { name: "Confirm & Pay" })).toBeVisible();
  await payment(page, "4000000000000002");
  await expect(page.getByTestId("booking-payment-error")).toContainText("declined");
  const afterDecline: Fixtures = await (await request.get(`${API}/__control`)).json();
  expect(afterDecline.bookings).toHaveLength(fixtures.bookings.length + 1);
  const booking = afterDecline.bookings.at(-1)!;
  await page.getByTestId("payment-card-number-input").fill("4111111111111111");
  await page.getByTestId("payment-cvv-input").fill("123");
  await page.getByTestId("booking-payment-submit-button").click();
  await expect(page).toHaveURL(new RegExp(`/bookings/${booking._id}/confirmation$`));
  const afterRetry: Fixtures = await (await request.get(`${API}/__control`)).json();
  expect(afterRetry.bookings).toHaveLength(afterDecline.bookings.length);
  expect(afterRetry.bookings.at(-1)?.status).toBe("confirmed");
  await page.goto(`/bookings/${booking._id}`);
  await page.getByTestId("cancel-booking-button").click();
  await page.getByTestId("cancel-booking-confirm-dialog-confirm-button").click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
});

test("pending deadline refreshes the booking after expiry", async ({ page, request }) => {
  await login(page);
  await request.post(`${API}/__control`, { data: { pendingExpiresInMs: 5000 } });
  const pending = fixtures.bookings.find(item => item.status === "pending")!;
  await page.goto(`/bookings/${pending._id}`);
  await expect(page.getByText(/Payment due by/)).toBeVisible();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
  await expect(page.getByTestId("booking-payment-form")).toHaveCount(0);
});

test("admin booking pagination reaches records after the first fifty and batches users", async ({ page, request }) => {
  await login(page, "admin");
  await request.post(`${API}/__control`, { data: { bookingCount: 53 } });
  await page.goto("/admin/bookings");
  await expect(page.getByTestId("admin-bookings-table").locator("tbody tr")).toHaveCount(20);
  const state: Fixtures = await (await request.get(`${API}/__control`)).json();
  expect(state.requests["GET /user/allUsers"]).toBe(1);
  await page.getByTestId("admin-bookings-pagination-page-3-link").click();
  await expect(page.getByTestId("admin-bookings-table").locator("tbody tr")).toHaveCount(13);
});

test("booking search uses one paginated API request", async ({ page, request }) => {
  await login(page);
  await request.post(`${API}/__control`, { data: { bookingCount: 53 } });
  const before: Fixtures = await (await request.get(`${API}/__control`)).json();
  await page.goto("/bookings?search=Toyota%20Corolla&page=6");
  await expect(page.getByTestId(/^booking-list-item-/)).toHaveCount(3);
  await expect(page.getByTestId("my-bookings-pagination-page-6-link")).toHaveAttribute("aria-current", "page");
  const after: Fixtures = await (await request.get(`${API}/__control`)).json();
  expect(after.requests["GET /booking"] - (before.requests["GET /booking"] || 0)).toBe(1);
});

test("booking search remains correct with an older API that ignores search", async ({ page, request }) => {
  await login(page);
  await request.post(`${API}/__control`, { data: { legacySearch: true } });
  await page.goto(`/bookings?search=${fixtures.bookings[0]._id}`);
  await expect(page.getByTestId(/^booking-list-item-/)).toHaveCount(1);
  await expect(page.getByTestId(`booking-list-item-${fixtures.bookings[0]._id}-link`)).toBeVisible();
});

test("admin car creation, gallery cover and edit", async ({ page, request }) => {
  await login(page, "admin");
  await page.goto("/admin/cars");
  await page.getByTestId("admin-add-car-button").click();
  await page.getByTestId("admin-car-brand-input").fill("Browser");
  await page.getByTestId("admin-car-model-input").fill("Car");
  await page.getByTestId("admin-car-license-plate-input").fill("E2E-123");
  await page.getByTestId("admin-car-price-input").fill("1200");
  await page.getByTestId("admin-car-color-input").fill("White");
  await expect(page.getByTestId("admin-car-images-input")).toHaveClass(/sr-only/);
  const carImageChooser = page.waitForEvent("filechooser");
  await page.getByTestId("admin-car-images-browse-button").click();
  await (await carImageChooser).setFiles({ name: "car.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=", "base64") });
  await expect(page.getByTestId("admin-car-cover-0")).toHaveText("Cover photo");
  await page.getByTestId("admin-car-form-submit-button").click();
  await expect(page.getByTestId("admin-car-form-modal")).not.toBeVisible();
  const state: Fixtures = await (await request.get(`${API}/__control`)).json();
  const car = state.cars.find(item => item.brand === "Browser")!;
  await expect(page.getByTestId(`admin-car-row-${car._id}`)).toBeVisible();
  await page.getByTestId(`admin-car-${car._id}-edit-button`).click();
  await page.getByTestId("admin-car-price-input").fill("2000");
  await page.getByTestId("admin-car-form-submit-button").click();
  await expect(page.getByTestId(`admin-car-row-${car._id}`)).toContainText("2,000");
});

test("Cloudflare HTML becomes an actionable login error instead of a password error", async ({ page, request }) => {
  await page.goto("/login");
  await request.post(`${API}/__control`, { data: { mode: "challenge" } });
  await page.getByTestId("login-email-input").fill("driver@prompt-drive.test");
  await page.getByTestId("login-password-input").fill(PASSWORD);
  await page.getByTestId("login-submit-button").click();
  await expect(page.getByTestId("login-form-error")).toContainText("temporarily unavailable");
  await expect(page.getByTestId("login-form-error")).not.toContainText("Just a moment");
});
