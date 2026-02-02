import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, getRequestTypeName, getStatusLabel, BUDGET_TYPES } from "@shared/constants";
import { AlertCircle, FileText } from "lucide-react";

export default function MyRequests() {
  const { data: requests, isLoading } = trpc.requests.myRequests.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();

  const getStatusBadgeClass = (status: string) => {
    if (status === 'pending') return 'status-pending';
    if (status === 'budget_cut') return 'status-budget-cut';
    if (status === 'completed') return 'status-completed';
    return 'status-pending';
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">คำขอของฉัน</h1>
          <p className="text-muted-foreground mt-2">
            ติดตามสถานะคำขอทั้งหมดของคุณ
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              รายการคำขอ ({requests?.length || 0})
            </CardTitle>
            <CardDescription>คำขอทั้งหมดที่คุณสร้าง</CardDescription>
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
                <AlertDescription>คุณยังไม่มีคำขอในระบบ</AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-4">
                {requests?.map((request) => {
                  const activity = activities?.find((a) => a.id === request.activityId);
                  const project = projects?.find((p) => p.id === activity?.projectId);
                  const budgetAllocations = request.budgetType
                    ? JSON.parse(request.budgetType) as Array<{ type: string; amount: number }>
                    : [];

                  return (
                    <div
                      key={request.id}
                      className="border rounded-lg p-4 space-y-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-lg">
                              {getRequestTypeName(request.requestType)}
                            </h3>
                            <Badge variant="outline" className={getStatusBadgeClass(request.status)}>
                              {getStatusLabel(request.status)}
                            </Badge>
                            {request.deputyApproved === 1 && (
                              <Badge variant="outline" className="bg-green-100 text-green-800">
                                ✓ รอง ผอ.
                              </Badge>
                            )}
                            {request.directorApproved === 1 && (
                              <Badge variant="outline" className="bg-emerald-100 text-emerald-800">
                                ✓ ผอ.
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            โครงการ: {project?.name} → กิจกรรม: {activity?.name}
                          </p>
                          <p className="text-sm">{request.description}</p>
                          <p className="text-xs text-muted-foreground">
                            วันที่สร้าง: {new Date(request.createdAt).toLocaleDateString('th-TH', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">
                            {formatCurrency(parseFloat(request.amount))} บาท
                          </p>
                        </div>
                      </div>

                      {budgetAllocations.length > 0 && (
                        <div className="pt-3 border-t">
                          <p className="text-sm font-semibold mb-2">งบประมาณที่ตัด:</p>
                          <div className="grid gap-2 md:grid-cols-2">
                            {budgetAllocations.map((alloc) => {
                              const budgetType = BUDGET_TYPES.find(t => t.id === alloc.type);
                              return (
                                <div
                                  key={alloc.type}
                                  className="flex justify-between items-center p-2 bg-muted/50 rounded"
                                >
                                  <span className="text-sm">{budgetType?.name || alloc.type}</span>
                                  <span className="font-semibold">{formatCurrency(alloc.amount)} บาท</span>
                                </div>
                              );
                            })}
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
