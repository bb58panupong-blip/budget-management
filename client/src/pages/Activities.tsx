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
import { AlertCircle, ListTodo, Trash2, Plus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Activities() {
  const [projectId, setProjectId] = useState("");
  const [activityName, setActivityName] = useState("");
  const [budgetRegular, setBudgetRegular] = useState("");
  const [budgetActivity, setBudgetActivity] = useState("");
  const [budgetMaintenance, setBudgetMaintenance] = useState("");
  const [budgetRevenue, setBudgetRevenue] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: activities, isLoading } = trpc.activities.list.useQuery();

  const createMutation = trpc.activities.create.useMutation({
    onSuccess: () => {
      toast.success("เพิ่มกิจกรรมสำเร็จ");
      setProjectId("");
      setActivityName("");
      setBudgetRegular("");
      setBudgetActivity("");
      setBudgetMaintenance("");
      setBudgetRevenue("");
      utils.activities.list.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    }
  });

  const deleteMutation = trpc.activities.delete.useMutation({
    onSuccess: () => {
      toast.success("ลบกิจกรรมสำเร็จ");
      utils.activities.list.invalidate();
      setDeleteId(null);
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    }
  });

  const handleCreate = () => {
    if (!projectId || !activityName.trim()) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    createMutation.mutate({
      projectId: parseInt(projectId),
      name: activityName,
      budgetRegular: budgetRegular || "0",
      budgetActivity: budgetActivity || "0",
      budgetMaintenance: budgetMaintenance || "0",
      budgetRevenue: budgetRevenue || "0",
    });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id });
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">จัดการกิจกรรม</h1>
          <p className="text-muted-foreground mt-2">เพิ่มและจัดการกิจกรรมในแต่ละโครงการ</p>
        </div>

        {/* Add Activity Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              เพิ่มกิจกรรมใหม่
            </CardTitle>
            <CardDescription>กรอกข้อมูลกิจกรรมและงบประมาณ 4 ประเภท</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="projectId">เลือกโครงการ</Label>
              <Select value={projectId} onValueChange={setProjectId}>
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
              <Label htmlFor="activityName">ชื่อกิจกรรม</Label>
              <Input
                id="activityName"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                placeholder="กรอกชื่อกิจกรรม"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {BUDGET_TYPES.map((type) => (
                <div key={type.id} className="space-y-2">
                  <Label htmlFor={type.id}>{type.name}</Label>
                  <Input
                    id={type.id}
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      type.id === 'regular' ? budgetRegular :
                      type.id === 'activity' ? budgetActivity :
                      type.id === 'maintenance' ? budgetMaintenance :
                      budgetRevenue
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      if (type.id === 'regular') setBudgetRegular(value);
                      else if (type.id === 'activity') setBudgetActivity(value);
                      else if (type.id === 'maintenance') setBudgetMaintenance(value);
                      else setBudgetRevenue(value);
                    }}
                    placeholder="0.00"
                  />
                </div>
              ))}
            </div>

            <Button 
              onClick={handleCreate} 
              disabled={createMutation.isPending}
              className="w-full md:w-auto"
            >
              {createMutation.isPending ? "กำลังเพิ่ม..." : "เพิ่มกิจกรรม"}
            </Button>
          </CardContent>
        </Card>

        {/* Activities List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ListTodo className="w-5 h-5" />
              รายการกิจกรรม ({activities?.length || 0})
            </CardTitle>
            <CardDescription>กิจกรรมทั้งหมดในระบบ</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : activities && activities.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>ยังไม่มีกิจกรรมในระบบ</AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-4">
                {activities?.map((activity) => {
                  const project = projects?.find(p => p.id === activity.projectId);
                  const totalBudget = 
                    parseFloat(activity.budgetRegular) +
                    parseFloat(activity.budgetActivity) +
                    parseFloat(activity.budgetMaintenance) +
                    parseFloat(activity.budgetRevenue);

                  return (
                    <div
                      key={activity.id}
                      className="border rounded-lg p-4 space-y-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{activity.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            โครงการ: {project?.name || 'ไม่พบโครงการ'}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteId(activity.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          ลบ
                        </Button>
                      </div>

                      <div className="grid gap-3 md:grid-cols-4">
                        {BUDGET_TYPES.map((type, index) => {
                          const budgetKey = `budget${type.id.charAt(0).toUpperCase() + type.id.slice(1)}` as keyof typeof activity;
                          const budget = parseFloat(String(activity[budgetKey] || 0));
                          const colors = ['purple', 'teal', 'amber', 'indigo'];
                          
                          return (
                            <div
                              key={type.id}
                              className={`p-3 rounded-lg border-l-4 border-${colors[index]}-500 bg-${colors[index]}-50/50`}
                            >
                              <p className="text-xs text-muted-foreground">{type.name}</p>
                              <p className="text-lg font-semibold">{formatCurrency(budget)} บาท</p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-right pt-2 border-t">
                        <span className="text-sm text-muted-foreground">งบประมาณรวม: </span>
                        <span className="text-lg font-bold text-primary">
                          {formatCurrency(totalBudget)} บาท
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ยืนยันการลบกิจกรรม</AlertDialogTitle>
            <AlertDialogDescription>
              คุณแน่ใจหรือไม่ว่าต้องการลบกิจกรรมนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              ลบกิจกรรม
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </BudgetDashboardLayout>
  );
}
