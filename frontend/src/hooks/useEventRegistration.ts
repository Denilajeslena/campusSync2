import { useState } from "react";
import { registerForEvent } from "../services/student";

export const useEventRegistration = () => {
  const [registering, setRegistering] = useState<string | null>(null);

  const handleRegister = async (eventId: string, onSuccess?: () => void) => {
    try {
      setRegistering(eventId);
      await registerForEvent(eventId);
      onSuccess?.();
    } catch (error) {
      console.error("Registration failed:", error);
      throw error;
    } finally {
      setRegistering(null);
    }
  };

  return { handleRegister, registering };
};