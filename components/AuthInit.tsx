"use client";
import { useEffect } from "react";
import { ensureSession } from "@/lib/supabase";

export default function AuthInit() {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http")) {
      console.warn("Formalízate: falta configurar NEXT_PUBLIC_SUPABASE_URL en .env.local");
      return;
    }
    ensureSession();
  }, []);
  return null;
}
