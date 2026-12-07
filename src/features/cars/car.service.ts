import { ApiError, apiFetch } from "@/core/services/api.service";
import type { Car, CarFormInput, CarSearchParams } from "@/core/types/car.type";
import { filterCars, type ApiCar, toCar } from "@/features/cars/car.util";

function toApiInput(input: CarFormInput) {
  const { available, ...details } = input;
  return { ...details, status: available ? "available" : "coming_soon" };
}

export async function getCars(filters: CarSearchParams = {}): Promise<Car[]> {
  return filterCars((await apiFetch<ApiCar[]>("/cars")).map(toCar), filters);
}

export async function getCarById(id: string): Promise<Car | null> {
  try {
    return toCar(await apiFetch<ApiCar>(`/cars/${id}`));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function createCar(input: CarFormInput): Promise<Car> {
  return toCar(await apiFetch<ApiCar>("/cars", { method: "POST", data: toApiInput(input) }));
}

export async function updateCar(id: string, input: CarFormInput): Promise<Car> {
  return toCar(await apiFetch<ApiCar>(`/cars/${id}`, { method: "PATCH", data: toApiInput(input) }));
}

export async function deleteCar(id: string): Promise<void> {
  await apiFetch(`/cars/${id}`, { method: "DELETE" });
}
