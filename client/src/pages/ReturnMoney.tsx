import { useState } from "react";
import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { BUDGET_TYPES, formatCurrency } from "@shared/constants";
import { AlertCircle, DollarSign, CheckCircle } from "lucide-react";

export default function ReturnMoney() {
  const [projectId, setProjectId] = useState("");
  const [activityId, setActivityId] = useState("");
  const [returns, setReturns] = useState<Record<string, string>>({});

  const utils = trpc.useUtils();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();

  const filteredActivities = activities?.filter(
    (act) => !projectId || act.projectId === parseInt(projectId)
  );

  const selectedActivity = activities?.find(a => a.id === parseInt(activityId));

  const returnMutation = trpc.requests.returnMoney.useMutation({
    onSuccess: () => {
      toast.success("คืนเงินยืมสำเร็จ");
      setProjectId("");
      setActivityId("");
      setReturns({});
      utils.activities.list.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    },
  });

  const handleReturn = () => {
    if (!activityId) {
      toast.error("กรุณาเลือกกิจกรรม");
      return;
    }

    const returnList = Object.entries(returns)
      .filter(([_, value]) => parseFloat(value || "0") > 0)
      .map(([type, value]) => ({
        type,
        amount: parseFloat(value),
      }));

    if (returnList.length === 0) {
      toast.error("กรุณากรอกจำนวนเงินที่ต้องการคืน");
      return;
    }

    returnMutation.mutate({
      activityId: parseInt(activityId),
      returns: returnList,
    });
  };

  const getBorrowed = (type: string) => {
    if (!selectedActivity) return 0;
    const key = `borrowed${type.charAt(0).toUpperCase() + type.slice(1)}` as keyof typeof selectedActivity;
    return parseFloat(String((selectedActivity as any)[key] || 0));
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 max-w-4xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">คืนเงินยืม</h1>
          <p className="text-muted-foreground mt-2">
            บันทึกการคืนเงินยืมของแต่ละกิจกรรม
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              ฟอร์มคืนเงินยืม
            </CardTitle>
            <CardDescription>
              เลือกกิจกรรมและระบุจำนวนเงินที่คืนในแต่ละประเภทงบประมาณ
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="projectId">โครงการ</Label>
                <Select
                  value={projectId}
                  onValueChange={(value) => {
                    setProjectId(value);
                    setActivityId("");
                    setReturns({});
                  }}
                >
                  <SelectTrigger id="projectId">
                    <SelectValue placeholder="เลือกโครงการ" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects?.map((project) => (
                      <SelectItem key={project.id} value={project.id.toString()}>
                        {project.name} ({project.department})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="activityId">กิจกรรม</Label>
                <Select
                  value={activityId}
                  onValueChange={(value) => {
                    setActivityId(value);
                    setReturns({});
                  }}
                  disabled={!projectId}
                >
                  <SelectTrigger id="activityId">
                    <SelectValue placeholder="เลือกกิจกรรม" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredActivities?.map((activity) => (
                      <SelectItem key={activity.id} value={activity.id.toString()}>
                        {activity.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedActivity ? (
              <>
                <div className="pt-4 border-t">
                  <p className="font-semibold mb-4">ยอดเงินยืมคงค้าง:</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {BUDGET_TYPES.map((type, index) => {
                      const borrowed = getBorrowed(type.id);
                      const colors = ['purple', 'teal', 'amber', 'indigo'];

                      return (
                        <div
                          key={type.id}
                          className={`p-4 rounded-lg border-l-4 border-${colors[index]}-500 bg-${colors[index]}-50/50 space-y-3`}
                        >
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-medium">{type.name}</p>
                            <p className="text-sm font-semibold text-red-600">
                              ยืม: {formatCurrency(borrowed)} บาท
                            </p>
                          </div>
                          
                          {borrowed > 0 && (
                            <div className="space-y-1">
                              <Label htmlFor={`return-${type.id}`} className="text-xs">
                                จำนวนเงินที่คืน (บาท)
                              </Label>
                              <Input
                                id={`return-${type.id}`}
                                type="number"
                                min="0"
                                max={borrowed}
                                step="0.01"
                                value={returns[type.id] || ""}
                                onChange={(e) =>
                                  setReturns({
                                    ...returns,
                                    [type.id]: e.target.value,
                                  })
                                }
                                placeholder="0.00"
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button
                  onClick={handleReturn}
                  disabled={returnMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  {returnMutation.isPending ? "กำลังบันทึก..." : "บันทึกการคืนเงิน"}
                </Button>
              </>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>กรุณาเลือกโครงการและกิจกรรม</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </BudgetDashboardLayout>
  );
}
