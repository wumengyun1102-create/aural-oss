"use client";

import { useAppLocale } from "@/components/app-locale-provider";
import { AIGenerator } from "@/components/interview/ai-generator";
import { useProject } from "@/components/project-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AI_TONES, FOLLOW_UP_DEPTHS, LANGUAGES } from "@/lib/constants";
import { trpc } from "@/lib/trpc/client";
import {
  Loader2,
  MessageSquare,
  Mic,
  PenLine,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function NewInterviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentProject } = useProject();
  const projectId =
    searchParams.get("projectId") ?? currentProject?.id ?? undefined;
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [objective, setObjective] = useState("");
  const [chatEnabled, setChatEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [aiTone, setAiTone] = useState<
    "CASUAL" | "PROFESSIONAL" | "FORMAL" | "FRIENDLY"
  >("FRIENDLY");
  const [followUpDepth, setFollowUpDepth] = useState<
    "LIGHT" | "MODERATE" | "DEEP"
  >("MODERATE");
  const [language, setLanguage] = useState("en");
  const [duration, setDuration] = useState<number | undefined>(undefined);
  const [antiCheatingEnabled, setAntiCheatingEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const createMutation = trpc.interview.create.useMutation({
    onSuccess: (interview) => {
      toast({ title: "面试已创建" });
      router.push(`/interviews/${interview.id}/edit`);
    },
    onError: (error) => {
      toast({
        title: "错误",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createMutation.mutateAsync({
        projectId,
        title,
        description,
        objective,
        chatEnabled,
        voiceEnabled,
        videoEnabled,
        aiTone,
        followUpDepth,
        language,
        timeLimitMinutes: duration,
        antiCheatingEnabled,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">创建面试</h1>
        <p className="text-muted-foreground">手动创建，或使用 AI 为你生成一场面试。</p>
      </div>

      <Tabs defaultValue="ai" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ai" className="gap-2">
            <Sparkles className="h-4 w-4" />
            AI 生成器
          </TabsTrigger>
          <TabsTrigger value="manual" className="gap-2">
            <PenLine className="h-4 w-4" />
            手动创建
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai">
          <AIGenerator projectId={projectId} />
        </TabsContent>

        <TabsContent value="manual">
          <Card>
            <CardHeader>
              <CardTitle>手动创建</CardTitle>
              <CardDescription>先完成基础设置，然后在编辑器中添加题目。</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleManualCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">标题</Label>
                  <Input
                    id="title"
                    placeholder="例如：高级 React 开发工程师面试"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">描述</Label>
                  <Textarea
                    id="description"
                    placeholder="简要描述这场面试..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="objective">目标</Label>
                  <Textarea
                    id="objective"
                    placeholder="你希望通过这场面试了解什么？"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">时长（分钟）</Label>
                  <Input
                    id="duration"
                    type="number"
                    min={1}
                    max={120}
                    placeholder="例如：30"
                    value={duration ?? ""}
                    onChange={(e) =>
                      setDuration(
                        e.target.value ? Number(e.target.value) : undefined,
                      )
                    }
                  />
                  <p className="text-xs text-muted-foreground">可选。建议的面试时长限制。</p>
                </div>

                <div className="space-y-2">
                  <Label>沟通渠道</Label>
                  <p className="text-xs text-muted-foreground">
                    选择候选人在面试中的参与方式。至少启用一个渠道。
                  </p>
                  <div className="space-y-2 rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <Label>聊天</Label>
                          <p className="text-xs text-muted-foreground">文字消息</p>
                        </div>
                      </div>
                      <Switch
                        checked={chatEnabled}
                        onCheckedChange={(v) => {
                          if (!v && !voiceEnabled) return;
                          setChatEnabled(v);
                        }}
                      />
                    </div>
                    <div className="border-t" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mic className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <Label>语音</Label>
                          <p className="text-xs text-muted-foreground">语音对话（Chrome 或 Edge）</p>
                        </div>
                      </div>
                      <Switch
                        checked={voiceEnabled}
                        onCheckedChange={(v) => {
                          if (!v && !chatEnabled) return;
                          setVoiceEnabled(v);
                          if (!v) setVideoEnabled(false);
                        }}
                      />
                    </div>
                    <div className="border-t" />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Video className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <Label>视频</Label>
                          <p className="text-xs text-muted-foreground">摄像头与屏幕录制</p>
                        </div>
                      </div>
                      <Switch
                        checked={videoEnabled}
                        disabled={!voiceEnabled}
                        onCheckedChange={setVideoEnabled}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>防作弊模式</Label>
                  <div className="rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <Label>启用防作弊</Label>
                          <p className="text-xs text-muted-foreground">
                            需要摄像头、麦克风和屏幕共享。可监控切换标签页、阻止外部粘贴，并检测多屏。
                          </p>
                        </div>
                      </div>
                      <Switch
                        checked={antiCheatingEnabled}
                        onCheckedChange={setAntiCheatingEnabled}
                      />
                    </div>
                    {antiCheatingEnabled && (
                      <div className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                        <p className="font-medium">启用后，候选人将遇到以下限制：</p>
                        <ul className="mt-1 list-inside list-disc space-y-0.5">
                          <li>必须开启摄像头、麦克风和屏幕共享（不可跳过）</li>
                          <li>切换标签页和窗口失焦会被记录并标记</li>
                          <li>将阻止从面试页面外部粘贴内容</li>
                          <li>会检测并警告多显示器环境</li>
                        </ul>
                        <p className="mt-1.5 text-amber-700 dark:text-amber-300">
                          候选人在开始前会被明确告知这些限制。
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Configuration */}
                <div className="mt-4 space-y-3">
                  <Label className="block text-sm font-medium">AI 配置</Label>
                  <div className="grid gap-4 rounded-lg border p-3 sm:grid-cols-3">
                    <div className="space-y-2">
                      <Label>语气</Label>
                      <Select
                        value={aiTone}
                        onValueChange={(v) => setAiTone(v as typeof aiTone)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {AI_TONES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>追问深度</Label>
                      <Select
                        value={followUpDepth}
                        onValueChange={(v) =>
                          setFollowUpDepth(v as typeof followUpDepth)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FOLLOW_UP_DEPTHS.map((d) => (
                            <SelectItem key={d.value} value={d.value}>
                              {d.label}（{d.description}）
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>语言</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LANGUAGES.map((l) => (
                            <SelectItem key={l.value} value={l.value}>
                              {l.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={loading || !title}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  创建面试
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}