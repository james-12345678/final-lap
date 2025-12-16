import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { User } from "lucide-react";

const Settings = () => {
  const { user, updateUser } = useAuth();

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });
  const [isProfileSaving, setIsProfileSaving] = useState(false);

  const handleSaveProfile = async () => {
    setIsProfileSaving(true);
    try {
      updateUser(profileData);
      alert("Profile saved successfully!");
    } catch (error) {
      alert("Failed to save profile. Please try again.");
    } finally {
      setIsProfileSaving(false);
    }
  };

  return (
    <div className="p-3 sm:p-4 max-w-4xl mx-auto mobile-scroll-safe">
      <div className="mb-3 sm:mb-4">
        <h1 className="text-sm sm:text-base font-bold mb-2 bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-xs text-foreground font-medium">
          Manage your profile information
        </p>
      </div>

      <div className="grid gap-3 sm:gap-4">
        {/* Profile Settings */}
        <Card className="bg-gradient-to-br from-white to-neural-blue/8 border-electric-teal/30 shadow-md">
          <CardHeader className="p-3 sm:p-4">
            <CardTitle className="flex items-center gap-2 text-xs">
              <User className="h-4 w-4 sm:h-5 sm:w-5" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-3 sm:p-4 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="name" className="text-xs">
                  Full Name
                </Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1 sm:space-y-2">
                <Label htmlFor="email" className="text-xs">
                  Email
                </Label>
                <Input
                  id="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                  className="text-xs"
                />
              </div>
            </div>
            <Button
              size="sm"
              className="text-xs w-full sm:w-auto"
              onClick={handleSaveProfile}
              disabled={isProfileSaving}
            >
              {isProfileSaving ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
