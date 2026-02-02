import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BUDGET_TYPES, DEPARTMENTS, formatCurrency } from "@shared/constants";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, TrendingUp, TrendingDown, DollarSign, FileDown } from "lucide-react";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";

export default function Summary() {
  const { data: projects, isLoading: loadingProjects } = trpc.projects.list.useQuery();
  const { data: activities, isLoading: loadingActivities } = trpc.activities.list.useQuery();

  const isLoading = loadingProjects || loadingActivities;

  // Calculate budget summary
  const budgetSummary = BUDGET_TYPES.map(type => {
    const key = type.id;
    const budgetKey = `budget${key.charAt(0).toUpperCase() + key.slice(1)}`;
    const usedKey = `used${key.charAt(0).toUpperCase() + key.slice(1)}`;
    const borrowedKey = `borrowed${key.charAt(0).toUpperCase() + key.slice(1)}`;

    const budget = activities?.reduce((sum, act) => sum + parseFloat(String((act as any)[budgetKey] || 0)), 0) || 0;
    const used = activities?.reduce((sum, act) => sum + parseFloat(String((act as any)[usedKey] || 0)), 0) || 0;
    const borrowed = activities?.reduce((sum, act) => sum + parseFloat(String((act as any)[borrowedKey] || 0)), 0) || 0;
    const remaining = budget - used - borrowed;

    return {
      ...type,
      budget,
      used,
      borrowed,
      remaining,
      percentage: budget > 0 ? ((used + borrowed) / budget) * 100 : 0
    };
  });

  // Calculate department summary
  const departmentSummary = DEPARTMENTS.map(dept => {
    const deptProjects = projects?.filter(p => p.department === dept) || [];
    const deptActivities = activities?.filter(act => 
      deptProjects.some(p => p.id === act.projectId)
    ) || [];

    const budget = deptActivities.reduce((sum, act) => {
      return sum + 
        parseFloat(String(act.budgetRegular || 0)) +
        parseFloat(String(act.budgetActivity || 0)) +
        parseFloat(String(act.budgetMaintenance || 0)) +
        parseFloat(String(act.budgetRevenue || 0));
    }, 0);

    const used = deptActivities.reduce((sum, act) => {
      return sum + 
        parseFloat(String(act.usedRegular || 0)) +
        parseFloat(String(act.usedActivity || 0)) +
        parseFloat(String(act.usedMaintenance || 0)) +
        parseFloat(String(act.usedRevenue || 0));
    }, 0);

    const borrowed = deptActivities.reduce((sum, act) => {
      return sum + 
        parseFloat(String(act.borrowedRegular || 0)) +
        parseFloat(String(act.borrowedActivity || 0)) +
        parseFloat(String(act.borrowedMaintenance || 0)) +
        parseFloat(String(act.borrowedRevenue || 0));
    }, 0);

    return {
      department: dept,
      projectCount: deptProjects.length,
      activityCount: deptActivities.length,
      budget,
      used,
      borrowed,
      remaining: budget - used - borrowed,
      percentage: budget > 0 ? ((used + borrowed) / budget) * 100 : 0
    };
  }).filter(d => d.budget > 0);

  const totalBudget = budgetSummary.reduce((sum, b) => sum + b.budget, 0);
  const totalUsed = budgetSummary.reduce((sum, b) => sum + b.used + b.borrowed, 0);
  const totalRemaining = totalBudget - totalUsed;

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">สรุปภาพรวมงบประมาณ</h1>
            <p className="text-muted-foreground mt-2">
              รายงานสถานะงบประมาณ ณ วันที่ {new Date().toLocaleDateString('th-TH', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <Button
            onClick={() => window.print()}
            variant="outline"
            className="no-print"
          >
            <FileDown className="w-4 h-4 mr-2" />
            ส่งออก PDF
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            {/* Budget Type Cards */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {budgetSummary.map((item, index) => {
                const colors = ['purple', 'teal', 'amber', 'indigo'];
                const color = colors[index];
                
                return (
                  <Card key={item.id} className={`border-l-4 border-${color}-500`}>
                    <CardHeader className="pb-3">
                      <CardDescription className="text-sm">{item.name}</CardDescription>
                      <CardTitle className="text-2xl">{formatCurrency(item.budget)} บาท</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">ใช้ไป:</span>
                        <span className="font-semibold text-red-600">{formatCurrency(item.used + item.borrowed)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">คงเหลือ:</span>
                        <span className="font-semibold text-green-600">{formatCurrency(item.remaining)}</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2 mt-2">
                        <div
                          className={`bg-${color}-500 h-2 rounded-full transition-all`}
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground text-right">
                        {item.percentage.toFixed(1)}% ใช้ไปแล้ว
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Total Summary */}
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  สรุปงบประมาณรวม
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">งบประมาณทั้งหมด</p>
                    <p className="text-2xl font-bold">{formatCurrency(totalBudget)} บาท</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">ใช้ไปแล้ว</p>
                    <p className="text-2xl font-bold text-red-600 flex items-center gap-2">
                      <TrendingDown className="w-5 h-5" />
                      {formatCurrency(totalUsed)} บาท
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">คงเหลือ</p>
                    <p className="text-2xl font-bold text-green-600 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      {formatCurrency(totalRemaining)} บาท
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Department Summary */}
            <Card>
              <CardHeader>
                <CardTitle>สรุปงบประมาณแยกตามกลุ่มงาน</CardTitle>
                <CardDescription>รายละเอียดการใช้งบประมาณของแต่ละกลุ่มงาน</CardDescription>
              </CardHeader>
              <CardContent>
                {departmentSummary.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>ยังไม่มีข้อมูลงบประมาณ</AlertDescription>
                  </Alert>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4">กลุ่มงาน</th>
                          <th className="text-center py-3 px-4">จำนวนโครงการ</th>
                          <th className="text-right py-3 px-4">งบทั้งหมด</th>
                          <th className="text-right py-3 px-4">ใช้ไป</th>
                          <th className="text-right py-3 px-4">คงเหลือ</th>
                          <th className="text-center py-3 px-4">%</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departmentSummary.map((dept, index) => (
                          <tr key={index} className="border-b hover:bg-muted/50">
                            <td className="py-3 px-4 font-medium">{dept.department}</td>
                            <td className="text-center py-3 px-4">{dept.projectCount}</td>
                            <td className="text-right py-3 px-4">{formatCurrency(dept.budget)}</td>
                            <td className="text-right py-3 px-4 text-red-600">{formatCurrency(dept.used + dept.borrowed)}</td>
                            <td className="text-right py-3 px-4 font-semibold text-green-600">
                              {formatCurrency(dept.remaining)}
                            </td>
                            <td className="text-center py-3 px-4">{dept.percentage.toFixed(0)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </BudgetDashboardLayout>
  );
}
