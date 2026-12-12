import { cookies } from "next/headers";
import { apiRequest } from "@/shared/api/http";
import { MockAccountBackend } from "./account.mock";
import type {
  AccountAddress,
  AccountBackend,
  AccountDashboard,
  AccountFavorite,
  AccountOrder,
  AccountUser,
  AddressInput,
  ProfileUpdateInput,
} from "./account.types";

class HttpAccountBackend implements AccountBackend {
  constructor(private readonly baseUrl: string) {}

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const store = await cookies();
    const token = store.get("hedwig_access_token")?.value;
    return apiRequest<T>(this.baseUrl, path, { ...init, token });
  }

  getUser() {
    return this.request<AccountUser>("/account/me");
  }

  getDashboard() {
    return this.request<AccountDashboard>("/account");
  }

  getOrders() {
    return this.request<AccountOrder[]>("/account/orders");
  }

  getOrder(id: string) {
    return this.request<AccountOrder | null>(
      `/account/orders/${encodeURIComponent(id)}`,
    );
  }

  getAddresses() {
    return this.request<AccountAddress[]>("/account/addresses");
  }

  getFavorites() {
    return this.request<AccountFavorite[]>("/account/favorites");
  }

  updateProfile(input: ProfileUpdateInput) {
    return this.request<AccountUser>("/account/profile", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  }

  addAddress(input: AddressInput) {
    return this.request<AccountAddress>("/account/addresses", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  updateAddress(id: string, input: AddressInput) {
    return this.request<AccountAddress>(
      `/account/addresses/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
  }

  async deleteAddress(id: string) {
    await this.request<{ ok: true }>(
      `/account/addresses/${encodeURIComponent(id)}`,
      { method: "DELETE" },
    );
  }

  async setDefaultAddress(id: string) {
    await this.request<{ ok: true }>(
      `/account/addresses/${encodeURIComponent(id)}/default`,
      { method: "POST" },
    );
  }

  async removeFavorite(slug: string) {
    await this.request<{ ok: true }>(
      `/account/favorites/${encodeURIComponent(slug)}`,
      { method: "DELETE" },
    );
  }
}

const apiUrl = process.env.HEDWIG_API_URL?.replace(/\/$/, "");

/**
 * Server-only account data adapter.
 *
 * Mock mode is used until the backend is available. Set HEDWIG_API_URL to
 * switch every account page/action to the real service. Authentication uses
 * the httpOnly `hedwig_access_token` cookie, which the backend/login flow
 * should set.
 */
export const accountService: AccountBackend = apiUrl
  ? new HttpAccountBackend(apiUrl)
  : new MockAccountBackend();
