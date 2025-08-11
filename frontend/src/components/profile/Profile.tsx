import { Mail, Shield } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../redux/slices/userSlice";
import dayjs from "dayjs";
import { BACKEND_URL } from "../../lib/constants";

export function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.profile);
  useEffect(() => {
    if (!user) {
      dispatch(fetchUserProfile());
    }
  }, [user, dispatch]);

  const imageUrl = user?.imgPath
      ? `${BACKEND_URL}/${user.imgPath.replace(/\\/g, '/')}`
      : undefined;

  return (
    <div className="relative">
      {/* Hero Section with Gradient Background */}
      <div className="relative h-80 bg-gradient-to-r from-blue-600 via-blue-700 to-teal-600 overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        
        {/* Decorative Elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl" />
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-teal-300/20 rounded-full blur-lg" />
      </div>

      {/* Profile Content */}
      <div className="relative -mt-32 px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start gap-8">
            {/* Avatar Section */}
            <div className="relative">
              <Avatar className="h-40 w-40 border-6 border-white shadow-2xl">
                <AvatarImage src={imageUrl} alt={user?.name} className="object-cover" />
                <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-teal-500 text-white">
                  {user?.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* User Information */}
            <div className="flex-1 space-y-6">
              {/* Name and Verification */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <h1 className="text-4xl lg:text-5xl font-bold text-white">{user?.name}</h1>
                  {user?.isVerified && (
                    <Badge className="bg-green-100 text-green-800 border-green-200 w-fit">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        Verified Account
                      </div>
                    </Badge>
                  )}
                </div>
              </div>

              {/* Contact Information Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Mail className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Email Address</p>
                      <p className="text-lg font-semibold text-gray-900">{user?.email}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-teal-100 rounded-full">
                      <Shield className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Role</p>
                      <p className="text-lg font-semibold text-gray-900 capitalize">{user?.role}</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Status Section */}
              <Card className="p-6 bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Account Status</h3>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-green-700 font-medium">Active & Verified</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Member since</p>
                    <p className="font-semibold text-gray-900">
                      {dayjs(user?.createdAt).format("MMMM YYYY")}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}