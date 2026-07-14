"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/products-data";

export interface DeliveryJob {
  id: string;
  orderRef: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  coordinates?: string; // Localisation GPS / Google Maps Link
  itemsSummary: string;
  totalAmount: number;
  paymentMethod: string;
  status: "pending" | "picked_up" | "delivered";
  updatedAt: string;
}

const STORAGE_KEY_JOBS = "bienvenu_delivery_jobs";
const STORAGE_KEY_TOKEN = "bienvenu_delivery_token";

// Charger les courses de livraison locales
export function loadDeliveryJobs(): DeliveryJob[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_JOBS);
    if (raw) return JSON.parse(raw);
  } catch {}
  
  // Quelques courses fictives par défaut si vide
  const defaultJobs: DeliveryJob[] = [
    {
      id: "job-1",
      orderRef: "BIV-A3N7P",
      customerName: "Amina Touré",
      customerPhone: "90123456",
      city: "Lomé",
      address: "Bè, face Pharmacie du Centre",
      coordinates: "https://www.google.com/maps?q=6.1311,1.2241",
      itemsSummary: "MacBook Air M4 (16 Go / 512 Go)",
      totalAmount: 945000,
      paymentMethod: "Flooz",
      status: "pending",
      updatedAt: new Date().toLocaleTimeString()
    }
  ];
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(defaultJobs));
  return defaultJobs;
}

// Enregistrer une nouvelle livraison
export function addDeliveryJob(job: Omit<DeliveryJob, "id" | "status" | "updatedAt">) {
  if (typeof window === "undefined") return;
  const jobs = loadDeliveryJobs();
  const newJob: DeliveryJob = {
    ...job,
    id: `job-${Date.now()}`,
    status: "pending",
    updatedAt: new Date().toLocaleTimeString()
  };
  jobs.unshift(newJob);
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));

  // Dispatch event local pour mettre à jour l'UI en temps réel si plusieurs onglets
  window.dispatchEvent(new Event("storage_jobs_updated"));
}

// Mettre à jour le statut d'une livraison
export function updateDeliveryJobStatus(id: string, status: "pending" | "picked_up" | "delivered") {
  if (typeof window === "undefined") return;
  const jobs = loadDeliveryJobs();
  const updated = jobs.map(j => j.id === id ? { ...j, status, updatedAt: new Date().toLocaleTimeString() } : j);
  localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(updated));
  window.dispatchEvent(new Event("storage_jobs_updated"));
}

// ─── Sécurité Token journalier ───────────────────────────────────────────────────
// Le code est généré à partir de la date du jour
export function getDailyDeliveryToken(): string {
  const dateStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  // Hash super simple basé sur la date du jour pour générer un code secret à 6 caractères
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = dateStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const token = Math.abs(hash).toString(16).substring(0, 6).toUpperCase();
  return `DLV-${token}`;
}

export function validateDeliveryToken(token: string): boolean {
  return token === getDailyDeliveryToken();
}
