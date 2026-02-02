import { useState } from "react";
import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { BUDGET_TYPES, formatCurrency, getRequestTypeName } from "@shared/constants";
import { AlertCircle, Scissors, CheckCircle } from "lucide-react";

export default function PendingBudget() {
  const [selectedRequest, setSelectedRequest] = useState<number | null>(null);
  const [budgetAllocations, setBudgetAllocations] = useState<Record<string, string>>({});

  const utils = trpc.useUtils();
  const { data: requests, isLoading } = trpc.requests.pendingBudget.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();

  const cutBudgetMutation = trpc.requests.cutBudget.useMutation({
    onSuccess: () => {
      toast.success("ตัดงบประมาณสำเร็จ");
      setSelectedRequest(null);
      setBudgetAllocations({});
      utils.requests.pendingBudget.invalidate();
      utils.activities.list.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    },
  });

  const handleCutBudget = (requestId: number) => {
    const request = requests?.find((r) => r.id === requestId);
    if (!request) return;

    const allocations = Object.entries(budgetAllocations)
      .filter(([key, value]) => key.startsWith(`${requestId}-`) && parseFloat(value || "0") > 0)
      .map(([key, value]) => ({
        type: key.split("-")[1],
        amount: parseFloat(value),
      }));

    const totalAllocated = allocations.reduce((sum, a) => sum + a.amount, 0);
    const requestAmount = parseFloat(request.amount);

    if (Math.abs(totalAllocated - requestAmount) > 0.01) {
      toast.error(`จำนวนเงินที่ตัดต้องรวมเป็น ${formatCurrency(requestAmount)} บาท`);
      return;
    }

    cutBudgetMutation.mutate({
      id: requestId,
      budgetType: JSON.stringify(allocations),
    });
  };

  const getActivityBudget = (activityId: number, budgetType: string) => {
    const activity = activities?.find((a) => a.id === activityId);
    if (!activity) return 0;

    const budgetKey = `budget${budgetType.charAt(0).toUpperCase() + budgetType.slice(1)}` as keyof typeof activity;
    const usedKey = `used${budgetType.charAt(0).toUpperCase() + budgetType.slice(1)}` as keyof typeof activity;
    const borrowedKey = `borrowed${budgetType.charAt(0).toUpperCase() + budgetType.slice(1)}` as keyof typeof activity;

    const budget = parseFloat(String((activity as any)[budgetKey] || 0));
    const used = parseFloat(String((activity as any)[usedKey] || 0));
    const borrowed = parseFloat(String((activity as any)[borrowedKey] || 0));

    return budget - used - borrowed;
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ตัดงบประมาณ</h1>
          <p className="text-muted-foreground mt-2">
            ตัดงบประมาณสำหรับคำขอที่รออนุมัติ
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scissors className="w-5 h-5" />
              คำขอที่รอตัดงบประมาณ ({requests?.length || 0})
            </CardTitle>
            <CardDescription>เลือกประเภทงบประมาณที่ต้องการตัดสำหรับแต่ละคำขอ</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-40 w-full" />
                ))}
              </div>
            ) : requests && requests.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>ไม่มีคำขอที่รอตัดงบประมาณ</AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-6">
                {requests?.map((request) => {
                  const activity = activities?.find((a) => a.id === request.activityId);
                  const project = projects?.find((p) => p.id === activity?.projectId);
                  const isExpanded = selectedRequest === request.id;
                  const requestAmount = parseFloat(request.amount);

                  return (
                    <div
                      key={request.id}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">
                              {getRequestTypeName(request.requestType)}
                            </h3>
                            <Badge variant="outline" className="status-pending">
                              รอตัดงบประมาณ
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            โครงการ: {project?.name} → กิจกรรม: {activity?.name}
                          </p>
                          <p className="text-sm">{request.description}</p>
                          <p className="text-sm text-muted-foreground">
                            ผู้ขอ: {request.requestorName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">
                            {formatCurrency(requestAmount)} บาท
                          </p>
                        </div>
                      </div>

                      {!isExpanded ? (
                        <Button
                          onClick={() => setSelectedRequest(request.id)}
                          variant="outline"
                          className="w-full"
                        >
                          <Scissors className="w-4 h-4 mr-2" />
                          ตัดงบประมาณ
                        </Button>
                      ) : (
                        <div className="space-y-4 pt-4 border-t">
                          <p className="font-semibold">เลือกประเภทงบประมาณที่ต้องการตัด:</p>
                          
                          <div className="grid gap-4 md:grid-cols-2">
                            {BUDGET_TYPES.map((type, index) => {
                              const remaining = getActivityBudget(request.activityId, type.id);
                              const allocated = parseFloat(
                                budgetAllocations[`${request.id}-${type.id}`] || "0"
                              );
                              const colors = ['purple', 'teal', 'amber', 'indigo'];

                              return (
                                <div
                                  key={type.id}
                                  className={`p-4 rounded-lg border-l-4 border-${colors[index]}-500 bg-${colors[index]}-50/50 space-y-2`}
                                >
                                  <div className="flex justify-between items-start">
                                    <p className="text-sm font-medium">{type.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      คงเหลือ: {formatCurrency(remaining)}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <Label htmlFor={`${request.id}-${type.id}`} className="text-xs">
                                      จำนวนที่ตัด (บาท)
                                    </Label>
                                    <Input
                                      id={`${request.id}-${type.id}`}
                                      type="number"
                                      min="0"
                                      max={remaining}
                                      step="0.01"
                                      value={budgetAllocations[`${request.id}-${type.id}`] || ""}
                                      onChange={(e) =>
                                        setBudgetAllocations({
                                          ...budgetAllocations,
                                          [`${request.id}-${type.id}`]: e.target.value,
                                        })
                                      }
                                      placeholder="0.00"
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button
                              onClick={() => handleCutBudget(request.id)}
                              disabled={cutBudgetMutation.isPending}
                              className="flex-1"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              {cutBudgetMutation.isPending ? "กำลังตัด..." : "ยืนยันตัดงบประมาณ"}
                            </Button>
                            <Button
                              onClick={() => {
                                setSelectedRequest(null);
                                setBudgetAllocations({});
                              }}
                              variant="outline"
                            >
                              ยกเลิก
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </BudgetDashboardLayout>
  );
}
