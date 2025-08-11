import React, { useState } from "react";
import axios from "axios";
import { User } from "lucide-react"; // assuming you use lucide-react for icons
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";
import axiosClient from "../../lib/axiosClient";
import { useNavigate } from "react-router";

export default function UserMenu() {
  const [open, setOpen] = useState(false);
  const toggleDropdown = () => setOpen((prev) => !prev);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const response = await axiosClient.post("/account/logout/");
      if (response.status === 200) {
        localStorage.clear();
        navigate("/")
        // optionally redirect or update UI here
        setOpen(false);
      }
    } catch (error) {
      console.error("Logout failed", error);
      // handle error UI if needed
    }
  };

  return (
    <div className="relative ml-6">
      <div
        className="flex items-center space-x-3 cursor-pointer select-none"
        onClick={toggleDropdown}
      >
        <span className="text-gray-400 text-sm">
          Welcome, <span className="text-teal-400">Amish Singh</span>
        </span>
        <Avatar className="">
          <AvatarImage src="" alt="User Avatar" />
          <AvatarFallback className="bg-gray-700 text-white">
            <User className="w-4 h-4" />
          </AvatarFallback>
        </Avatar>
      </div>

      {open && (
        <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <button
            onClick={handleLogout}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
