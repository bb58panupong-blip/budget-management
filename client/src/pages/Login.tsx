import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { USER_ROLES } from "@shared/constants";
import { School } from "lucide-react";

// Default passwords for each role
const DEFAULT_PASSWORDS: Record<string, string> = {
  'admin': '212224',
  'planner-1': '1234',
  'planner-2': '1234',
  'planner-3': '1234',
  'planner-4': '1234',
  'planner-5': '1234',
  'planner-6': '1234',
  'planner-7': '1234',
  'planner-8': '1234',
  'budget-general': '1234',
  'budget-special': '1234',
  'finance': '1234',
  'deputy': '1234',
  'director': '1234',
  'viewer': ''
};

export default function Login() {
  const [, setLocation] = useLocation();
  const [userType, setUserType] = useState<string>("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!userType) {
      toast.error("กรุณาเลือกประเภทผู้ใช้งาน");
      return;
    }

    if (userType !== 'viewer' && !password) {
      toast.error("กรุณากรอกรหัสผ่าน");
      return;
    }

    if (userType !== 'viewer' && password !== DEFAULT_PASSWORDS[userType]) {
      toast.error("รหัสผ่านไม่ถูกต้อง");
      setPassword("");
      return;
    }

    setLoading(true);
    
    // Store user info in sessionStorage
    sessionStorage.setItem('userRole', userType);
    sessionStorage.setItem('userName', USER_ROLES[userType as keyof typeof USER_ROLES]);
    
    toast.success("เข้าสู่ระบบสำเร็จ");
    
    setTimeout(() => {
      setLocation("/dashboard");
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <School className="w-10 h-10 text-primary" />
          </div>
          <div>
            <CardTitle className="text-3xl font-bold">ระบบงานงบประมาณ</CardTitle>
            <CardDescription className="text-base mt-2">โรงเรียนสุราษฎร์ธานี</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="userType">ประเภทผู้ใช้งาน</Label>
            <Select value={userType} onValueChange={setUserType}>
              <SelectTrigger id="userType">
                <SelectValue placeholder="เลือกประเภทผู้ใช้งาน" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(USER_ROLES).map(([key, value]) => (
                  <SelectItem key={key} value={key}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {userType && userType !== 'viewer' && (
            <div className="space-y-2">
              <Label htmlFor="password">รหัสผ่าน</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="กรอกรหัสผ่าน"
              />
            </div>
          )}

          <Button 
            onClick={handleLogin} 
            disabled={loading}
            className="w-full"
            size="lg"
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
