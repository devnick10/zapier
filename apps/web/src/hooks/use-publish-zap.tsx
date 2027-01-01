"use client";
import { api } from "@/lib/axios";
import { CreateZapPayload } from "@/lib/types";
import { useState } from "react";

export const usePublishZap = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<boolean | null>(null);

  const publish = async (data: CreateZapPayload) => {
    try {
      setLoading(true);
      const result = await api.post("/zap", data);
      if (result.status === 201) {
        setSuccess(true);
        return true;
      }
    } catch (error) {
      console.error(error);
      setSuccess(false);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { loading, publish, success };
};
