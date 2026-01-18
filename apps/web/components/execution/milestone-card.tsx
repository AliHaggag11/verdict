import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Task {
    id: string;
    title: string;
    description?: string;
    status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'BLOCKED';
    priority: 'low' | 'medium' | 'high';
    assignee?: { id: string; name: string };
}

interface Milestone {
    id: string;
    title: string;
    description?: string;
    status: string;
    tasks: Task[];
    dueDate?: string;
}

interface MilestoneCardProps {
    milestone: Milestone;
    onTaskUpdate: (taskId: string, status: string) => void;
}

export function MilestoneCard({ milestone, onTaskUpdate }: MilestoneCardProps) {
    const completedTasks = milestone.tasks.filter(t => t.status === 'DONE').length;
    const totalTasks = milestone.tasks.length;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return (
        <Card className="mb-6">
            <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>{milestone.title}</CardTitle>
                        {milestone.description && (
                            <p className="text-sm text-muted-foreground mt-1">{milestone.description}</p>
                        )}
                    </div>
                    <Badge variant={milestone.status === 'COMPLETED' ? 'default' : 'outline'}>
                        {milestone.status}
                    </Badge>
                </div>
                {totalTasks > 0 && (
                    <div className="w-full bg-secondary h-2 rounded-full mt-4 overflow-hidden">
                        <div
                            className="bg-primary h-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                )}
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {milestone.tasks.map(task => (
                        <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
                            <button
                                onClick={() => onTaskUpdate(task.id, task.status === 'DONE' ? 'TODO' : 'DONE')}
                                className={cn(
                                    "mt-0.5",
                                    task.status === 'DONE' ? "text-green-500" : "text-muted-foreground hover:text-primary"
                                )}
                            >
                                {task.status === 'DONE' ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                            </button>
                            <div className="flex-1">
                                <p className={cn("font-medium text-sm", task.status === 'DONE' && "line-through text-muted-foreground")}>
                                    {task.title}
                                </p>
                                {task.description && (
                                    <p className="text-xs text-muted-foreground mt-0.5">{task.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-2">
                                    <Badge variant="secondary" className="text-[10px] px-1.5 h-5">
                                        {task.priority}
                                    </Badge>
                                    {task.assignee && (
                                        <span className="text-[10px] text-muted-foreground bg-muted w-5 h-5 rounded-full flex items-center justify-center">
                                            {task.assignee.name.charAt(0)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {milestone.tasks.length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">No tasks yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
