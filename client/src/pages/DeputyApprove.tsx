import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { formatCurrency, getRequestTypeName, BUDGET_TYPES } from "@shared/constants";
import { AlertCircle, CheckCircle, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function DeputyApprove() {
  const utils = trpc.useUtils();
  const { data: requests, isLoading } = trpc.requests.pendingDeputy.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();

  const approveMutation = trpc.requests.approveDeputy.useMutation({
    onSuccess: () => {
      toast.success("อนุมัติสำเร็จ");
      utils.requests.pendingDeputy.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    },
  });

  const rejectMutation = trpc.requests.rejectDeputy.useMutation({
    onSuccess: () => {
      toast.success("ไม่อนุมัติและคืนงบประมาณแล้ว");
      utils.requests.pendingDeputy.invalidate();
      utils.activities.list.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    },
  });

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">อนุมัติคำขอ (รองผู้อำนวยการ)</h1>
          <p className="text-muted-foreground mt-2">
            พิจารณาอนุมัติคำขอที่ตัดงบประมาณแล้ว
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              คำขอที่รออนุมัติ ({requests?.length || 0})
            </CardTitle>
            <CardDescription>คำขอที่ผ่านการตัดงบประมาณแล้ว รออนุมัติจากรองผู้อำนวยการ</CardDescription>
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
                <AlertDescription>ไม่มีคำขอที่รออนุมัติ</AlertDescription>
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
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-lg">
                              {getRequestTypeName(request.requestType)}
                            </h3>
                            <Badge variant="outline" className="status-budget-cut">
                              ตัดงบแล้ว
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            โครงการ: {project?.name} → กิจกรรม: {activity?.name}
                          </p>
                          <p className="text-sm">{request.description}</p>
                          <p className="text-sm text-muted-foreground">
                            ผู้ขอ: {request.requestorName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            วันที่สร้าง: {new Date(request.createdAt).toLocaleDateString('th-TH')}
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

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => approveMutation.mutate({ id: request.id })}
                          disabled={approveMutation.isPending || rejectMutation.isPending}
                          className="flex-1"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          อนุมัติ
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="destructive"
                              disabled={approveMutation.isPending || rejectMutation.isPending}
                              className="flex-1"
                            >
                              <X className="w-4 h-4 mr-2" />
                              ไม่อนุมัติ
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>ยืนยันการไม่อนุมัติ</AlertDialogTitle>
                              <AlertDialogDescription>
                                คุณแน่ใจหรือไม่ว่าต้องการไม่อนุมัติคำขอนี้? 
                                งบประมาณที่ตัดไปแล้วจะถูกคืนกลับ และคำขอจะถูกลบออกจากระบบ
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => rejectMutation.mutate({ id: request.id })}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                ยืนยันไม่อนุมัติ
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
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
