import { useState } from "react";
import { trpc } from "@/lib/trpc";
import BudgetDashboardLayout from "@/components/BudgetDashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { REQUEST_TYPES } from "@shared/constants";
import { PlusCircle } from "lucide-react";

export default function CreateRequest() {
  const [projectId, setProjectId] = useState("");
  const [activityId, setActivityId] = useState("");
  const [requestType, setRequestType] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [requestorName, setRequestorName] = useState("");

  const utils = trpc.useUtils();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: activities } = trpc.activities.list.useQuery();

  const filteredActivities = activities?.filter(
    (act) => !projectId || act.projectId === parseInt(projectId)
  );

  const createMutation = trpc.requests.create.useMutation({
    onSuccess: () => {
      toast.success("สร้างคำขอสำเร็จ");
      setProjectId("");
      setActivityId("");
      setRequestType("");
      setDescription("");
      setAmount("");
      setRequestorName("");
      utils.requests.list.invalidate();
      utils.requests.myRequests.invalidate();
    },
    onError: (error) => {
      toast.error(`เกิดข้อผิดพลาด: ${error.message}`);
    },
  });

  const handleSubmit = () => {
    if (!activityId || !requestType || !description.trim() || !amount || !requestorName.trim()) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast.error("กรุณากรอกจำนวนเงินที่ถูกต้อง");
      return;
    }

    createMutation.mutate({
      activityId: parseInt(activityId),
      requestType: requestType as any,
      description,
      amount: amount,
      requestorName,
    });
  };

  return (
    <BudgetDashboardLayout>
      <div className="container py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">สร้างคำขอใหม่</h1>
          <p className="text-muted-foreground mt-2">กรอกข้อมูลเพื่อสร้างคำขอใช้งบประมาณ</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="w-5 h-5" />
              ฟอร์มคำขอ
            </CardTitle>
            <CardDescription>
              คำขอจะถูกส่งไปยังเจ้าหน้าที่งบประมาณเพื่อตัดงบประมาณ
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="projectId">โครงการ</Label>
              <Select value={projectId} onValueChange={(value) => {
                setProjectId(value);
                setActivityId("");
              }}>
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
              <Select value={activityId} onValueChange={setActivityId} disabled={!projectId}>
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

            <div className="space-y-2">
              <Label htmlFor="requestType">ประเภทคำขอ</Label>
              <Select value={requestType} onValueChange={setRequestType}>
                <SelectTrigger id="requestType">
                  <SelectValue placeholder="เลือกประเภทคำขอ" />
                </SelectTrigger>
                <SelectContent>
                  {REQUEST_TYPES.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.icon} {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestorName">ชื่อผู้ขอ</Label>
              <Input
                id="requestorName"
                value={requestorName}
                onChange={(e) => setRequestorName(e.target.value)}
                placeholder="กรอกชื่อผู้ขอ"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">จำนวนเงิน (บาท)</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">รายละเอียด</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="กรอกรายละเอียดคำขอ"
                rows={4}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              className="w-full"
              size="lg"
            >
              {createMutation.isPending ? "กำลังสร้างคำขอ..." : "สร้างคำขอ"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </BudgetDashboardLayout>
  );
}
