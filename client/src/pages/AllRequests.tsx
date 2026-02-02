import { useState } from "react";
import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { formatCurrency, getRequestTypeName, getStatusLabel, BUDGET_TYPES } from "@shared/constants";
import { AlertCircle, FileText, Download } from "lucide-react";
import { exportRequestsToExcel } from "@/lib/exportExcel";

export default function AllRequests() {
  const { data: requests, isLoading } = trpc.requests.list.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();

  const getStatusBadgeClass = (status: string) => {
    if (status === 'pending') return 'status-pending';
    if (status === 'budget_cut') return 'status-budget-cut';
    if (status === 'deputy_approved') return 'status-deputy-approved';
    if (status === 'completed') return 'status-completed';
    return 'status-pending';
  };

  const pendingRequests = requests?.filter(r => r.status === 'pending') || [];
  const budgetCutRequests = requests?.filter(r => r.status === 'budget_cut') || [];
  const deputyApprovedRequests = requests?.filter(r => r.status === 'deputy_approved') || [];
  const completedRequests = requests?.filter(r => r.status === 'completed') || [];

  const RequestCard = ({ request }: { request: any }) => {
    const activity = activities?.find((a) => a.id === request.activityId);
    const project = projects?.find((p) => p.id === activity?.projectId);
    const budgetAllocations = request.budgetType
      ? JSON.parse(request.budgetType) as Array<{ type: string; amount: number }>
      : [];

    return (
      <div className="border rounded-lg p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold">
                {getRequestTypeName(request.requestType)}
              </h3>
              <Badge variant="outline" className={getStatusBadgeClass(request.status)}>
                {getStatusLabel(request.status)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              โครงการ: {project?.name} → กิจกรรม: {activity?.name}
            </p>
            <p className="text-sm">{request.description}</p>
            <p className="text-xs text-muted-foreground">
              ผู้ขอ: {request.requestorName} | วันที่: {new Date(request.createdAt).toLocaleDateString('th-TH')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">
              {formatCurrency(parseFloat(request.amount))} บาท
            </p>
          </div>
        </div>

        {budgetAllocations.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs font-semibold mb-2">งบประมาณที่ตัด:</p>
            <div className="grid gap-1 md:grid-cols-2">
              {budgetAllocations.map((alloc) => {
                const budgetType = BUDGET_TYPES.find(t => t.id === alloc.type);
                return (
                  <div key={alloc.type} className="text-xs flex justify-between">
                    <span>{budgetType?.name || alloc.type}</span>
                    <span className="font-semibold">{formatCurrency(alloc.amount)} บาท</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleExportExcel = () => {
    if (!requests) return;
    
    const excelData = requests.map((request) => ({
      ...request,
      projectName: projects?.find(p => p.id === activities?.find(a => a.id === request.activityId)?.projectId)?.name || '-',
      activityName: activities?.find(a => a.id === request.activityId)?.name || '-',
    }));
    
    const now = new Date();
    const fileName = `คำขอทั้งหมด_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.xlsx`;
    exportRequestsToExcel(excelData, fileName);
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">คำขอทั้งหมด</h1>
            <p className="text-muted-foreground mt-2">
              ดูคำขอทั้งหมดในระบบแยกตามสถานะ
            </p>
          </div>
          <Button
            onClick={handleExportExcel}
            disabled={!requests || requests.length === 0}
            variant="outline"
            className="gap-2"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        ) : (
          <Tabs defaultValue="pending" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="pending">
                รอการตัด ({pendingRequests.length})
              </TabsTrigger>
              <TabsTrigger value="budget_cut">
                ตัดแล้ว ({budgetCutRequests.length})
              </TabsTrigger>
              <TabsTrigger value="deputy_approved">
                รอง ผอ. ({deputyApprovedRequests.length})
              </TabsTrigger>
              <TabsTrigger value="completed">
                เสร็จสิ้น ({completedRequests.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4 mt-6">
              {pendingRequests.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>ไม่มีคำขอที่รอการตัดงบประมาณ</AlertDescription>
                </Alert>
              ) : (
                pendingRequests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))
              )}
            </TabsContent>

            <TabsContent value="budget_cut" className="space-y-4 mt-6">
              {budgetCutRequests.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>ไม่มีคำขอที่ตัดงบประมาณแล้ว</AlertDescription>
                </Alert>
              ) : (
                budgetCutRequests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))
              )}
            </TabsContent>

            <TabsContent value="deputy_approved" className="space-y-4 mt-6">
              {deputyApprovedRequests.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>ไม่มีคำขอที่รองผู้อำนวยการอนุมัติแล้ว</AlertDescription>
                </Alert>
              ) : (
                deputyApprovedRequests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))
              )}
            </TabsContent>

            <TabsContent value="completed" className="space-y-4 mt-6">
              {completedRequests.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>ไม่มีคำขอที่เสร็จสิ้น</AlertDescription>
                </Alert>
              ) : (
                completedRequests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </BudgetDashboardLayout>
  );
}
