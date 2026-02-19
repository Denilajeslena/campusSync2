import React, { useState } from "react";
import { motion } from "framer-motion";

interface AuthToggleProps {
  activeTab?: "login" | "register";
  onChange?: (tab: "login" | "register") => void;
}

const tabs = ["login", "register"] as const;

export const AuthToggle: React.FC<AuthToggleProps> = ({ activeTab, onChange }) => {
  const [selected, setSelected] = useState<"login" | "register">(activeTab || "login");

  const handleTab = (tab: "login" | "register") => {
    setSelected(tab);
    onChange?.(tab);
  };

  return (
    <div className="flex justify-center w-full">
      <div className="relative flex p-1 rounded-full bg-white/5 backdrop-blur-md border border-white/10 w-72">
        {tabs.map((tab, idx) => {
          const isActive = selected === tab;
          return (
            <button
              key={tab}
              className={`relative z-10 flex-1 py-2 px-4 font-semibold text-sm transition-colors duration-200 rounded-full ${
                isActive ? "text-white" : "text-gray-400"
              }`}
              onClick={() => handleTab(tab)}
              type="button"
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          );
        })}
        <motion.div
          className="absolute top-0 left-0 h-full w-1/2 rounded-full bg-gradient-to-r from-purple-600 to-purple-400"
          animate={{ x: selected === "register" ? "100%" : "0%" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          style={{ zIndex: 1 }}
        />
      </div>
    </div>
  );
};

export default AuthToggle;
