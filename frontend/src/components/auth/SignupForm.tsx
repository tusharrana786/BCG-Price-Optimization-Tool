/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, Mail, Lock, User, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import { FaUser } from "react-icons/fa";
import { Button } from "../ui/button";
import axiosClient from "../../lib/axiosClient";
import { Label } from "../ui/label";
import { Input } from "../ui/input";


type SignupFormData = {
  email: string;
  password: string;
  confirmPassword: string;
  first_name: string;
  last_name: string;
  role: string;
};

export function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<SignupFormData>({
    mode: "onChange",
  });

  const password = watch("password");

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("first_name", data.first_name);
      formData.append("last_name", data.last_name)
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("role", "supplier")

      await axiosClient.post("/account/register/", formData, {
        withCredentials: true,
      });

      toast("Signup successful!", {
        style: { backgroundColor: "#16a34a", color: "white" },
      });

      navigate("/login");
    } catch (error: any) {
      toast("Signup failed", {
        description: error.response?.data?.msg || "An error occurred",
        style: { backgroundColor: "#DC2626", color: "white" },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, text: "", color: "" };

    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    const levels = [
      { text: "Very Weak", color: "bg-red-600" },
      { text: "Weak", color: "bg-orange-500" },
      { text: "Fair", color: "bg-yellow-500" },
      { text: "Good", color: "bg-blue-500" },
      { text: "Strong", color: "bg-green-500" },
    ];

    return { strength, ...levels[Math.max(strength - 1, 0)] };
  };

  const passwordStrength = getPasswordStrength(password || "");
  console.log("====color----", passwordStrength.color)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">

        {/*First Name */}
        <div className="space-y-2">
          <Label htmlFor="first_name" className="text-sm font-medium text-slate-700">
            First Name
          </Label>
          <div className="relative">
            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="first_name"
              type="text"
              placeholder="John"
              className={`pl-10 h-12 transition-all duration-200 bg-white ${
                errors.first_name
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-200"
              }`}
              {...register("first_name", {
                required: "First Name is required",
              })}
            />
          </div>
          {errors.first_name && (
            <p className="text-sm text-red-600 animate-in slide-in-from-left-1">
              {errors.first_name.message}
            </p>
          )}
        </div>

        {/*Last Name */}
        <div className="space-y-2">
          <Label htmlFor="last_name" className="text-sm font-medium text-slate-700">
            Last Name
          </Label>
          <div className="relative">
            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="last_name"
              type="text"
              placeholder="Doe"
              className={`pl-10 h-12 transition-all duration-200 bg-white ${
                errors.last_name
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-200"
              }`}
              {...register("last_name", {
                required: "Last Name is required",
              })}
            />
          </div>
          {errors.last_name && (
            <p className="text-sm text-red-600 animate-in slide-in-from-left-1">
              {errors.last_name.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email Address
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              className={`pl-10 h-12 transition-all duration-200 bg-white ${
                errors.email
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-200"
              }`}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Please enter a valid email address",
                },
              })}
            />
          </div>
          {errors.email && (
            <p className="text-sm text-red-600 animate-in slide-in-from-left-1">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-slate-700">
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className={`pl-10 pr-10 h-12 transition-all duration-200 bg-white ${
                errors.password
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-200"
              }`}
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
                validate: {
                  hasUpperCase: (v) =>
                    /[A-Z]/.test(v) || "Password must contain at least one uppercase letter",
                  hasLowerCase: (v) =>
                    /[a-z]/.test(v) || "Password must contain at least one lowercase letter",
                  hasNumber: (v) =>
                    /[0-9]/.test(v) || "Password must contain at least one number",
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Password Strength Indicator */}
          {password && (
            <div className="space-y-1">
              <div className="flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      i < passwordStrength.strength
                        ? passwordStrength.color
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <p className={`text-xs ${passwordStrength.color.replace("bg-", "text-")}`}>
                {passwordStrength.text}
              </p>
            </div>
          )}

          {errors.password && (
            <p className="text-sm text-red-600 animate-in slide-in-from-left-1">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
            Confirm Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              className={`pl-10 pr-10 h-12 transition-all duration-200 bg-white ${
                errors.confirmPassword
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-200"
              }`}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) =>
                  value === watch("password") || "Passwords don't match",
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-red-600 animate-in slide-in-from-left-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <Button
          type="submit"
          disabled={!isValid || isLoading}
          className="w-full h-12 bg-black text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:scale-100"
        >
          {isLoading ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Creating account...</span>
            </div>
          ) : (
            "Create Account"
          )}
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm text-slate-600">
          Already have an account?{" "}
          <button
            type="button"
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </p>
      </div>
    </form>
  );
}
